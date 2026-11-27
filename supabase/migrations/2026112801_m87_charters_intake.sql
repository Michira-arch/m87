-- Migration 2026112801: M87 Charters (Messier 87) Intake Tables
-- Shared Supabase project: strictly namespaced under public.m87_* with zero impact on existing tables.

-- ----------------------------------------------------------------------------
-- 1. CLIENT CHARTER REQUESTS (Request a Bus)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.m87_charter_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ref_code TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'quoted', 'confirmed', 'completed', 'cancelled')),
  contact_name TEXT NOT NULL,
  organization TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  vehicle_class TEXT NOT NULL,
  trip_type TEXT NOT NULL,
  pickup_zone TEXT NOT NULL,
  destination TEXT NOT NULL,
  trip_date DATE NOT NULL,
  time_window TEXT NOT NULL,
  notes TEXT,
  email_notified BOOLEAN NOT NULL DEFAULT false,
  email_message_id TEXT,
  email_error TEXT,
  source_url TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_m87_charter_requests_created
  ON public.m87_charter_requests (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_m87_charter_requests_status_date
  ON public.m87_charter_requests (status, trip_date);

ALTER TABLE public.m87_charter_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "m87_charter_requests_service_role" ON public.m87_charter_requests;
CREATE POLICY "m87_charter_requests_service_role" ON public.m87_charter_requests
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- ----------------------------------------------------------------------------
-- 2. FLEET PARTNER ONBOARDING (List Your Fleet)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.m87_fleet_partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ref_code TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (status IN ('pending_review', 'verified', 'active', 'paused', 'rejected')),
  owner_name TEXT NOT NULL,
  company_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  vehicle_class TEXT NOT NULL,
  fleet_count INTEGER NOT NULL CHECK (fleet_count >= 1 AND fleet_count <= 500),
  license_type TEXT NOT NULL,
  base_location TEXT NOT NULL,
  idle_windows TEXT NOT NULL,
  notes TEXT,
  email_notified BOOLEAN NOT NULL DEFAULT false,
  email_message_id TEXT,
  email_error TEXT,
  source_url TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_m87_fleet_partners_created
  ON public.m87_fleet_partners (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_m87_fleet_partners_status_class
  ON public.m87_fleet_partners (status, vehicle_class);

ALTER TABLE public.m87_fleet_partners ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "m87_fleet_partners_service_role" ON public.m87_fleet_partners;
CREATE POLICY "m87_fleet_partners_service_role" ON public.m87_fleet_partners
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- ----------------------------------------------------------------------------
-- 3. UPDATED_AT TRIGGER HELPER (namespaced to avoid collisions)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.m87_touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_m87_charter_requests_updated_at ON public.m87_charter_requests;
CREATE TRIGGER trg_m87_charter_requests_updated_at
  BEFORE UPDATE ON public.m87_charter_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.m87_touch_updated_at();

DROP TRIGGER IF EXISTS trg_m87_fleet_partners_updated_at ON public.m87_fleet_partners;
CREATE TRIGGER trg_m87_fleet_partners_updated_at
  BEFORE UPDATE ON public.m87_fleet_partners
  FOR EACH ROW
  EXECUTE FUNCTION public.m87_touch_updated_at();
