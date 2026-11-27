import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { sendIntakeNotificationEmail } from '@/lib/email';

export const runtime = 'nodejs';

const CONTACT_EMAIL = process.env.CONTACT_EMAIL || 'm87@bld.co.ke';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function clean(val: unknown, maxLen = 1200): string {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

function makeRef(prefix: 'REQ' | 'FLT'): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  const suffix = Math.random().toString(36).slice(2, 4).toUpperCase();
  return `M87-${prefix}-${num}${suffix}`;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;

    if (body.type !== 'client_charter' && body.type !== 'fleet_partner') {
      return NextResponse.json({ error: 'Invalid inquiry type.' }, { status: 400 });
    }

    const submittedAt = new Date().toISOString();
    const sourceUrl = req.headers.get('referer') || req.headers.get('origin') || 'https://m87.bld.co.ke';
    const userAgent = (req.headers.get('user-agent') || '').slice(0, 300);
    const supabase = getSupabaseAdmin();

    // ------------------------------------------------------------------------
    // 1. CLIENT CHARTER REQUEST ("Request a Bus")
    // ------------------------------------------------------------------------
    if (body.type === 'client_charter') {
      const contactName = clean(body.contactName, 160);
      const organization = clean(body.organization, 200);
      const phone = clean(body.phone, 60);
      const email = clean(body.email, 200);
      const vehicleClass = clean(body.vehicleClass, 120);
      const tripType = clean(body.tripType, 140);
      const pickup = clean(body.pickup, 200);
      const destination = clean(body.destination, 200);
      const tripDate = clean(body.tripDate, 20);
      const timeWindow = clean(body.timeWindow, 140);
      const notes = clean(body.notes, 1500);

      if (
        !contactName ||
        !organization ||
        !phone ||
        !email ||
        !vehicleClass ||
        !tripType ||
        !pickup ||
        !destination ||
        !tripDate ||
        !timeWindow
      ) {
        return NextResponse.json(
          { error: 'Please complete all required charter fields.' },
          { status: 400 }
        );
      }

      if (!EMAIL_RE.test(email)) {
        return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
      }

      if (!DATE_RE.test(tripDate)) {
        return NextResponse.json({ error: 'Please select a valid start date.' }, { status: 400 });
      }

      const refCode = makeRef('REQ');

      const { data: inserted, error: dbErr } = await supabase
        .from('m87_charter_requests')
        .insert({
          ref_code: refCode,
          contact_name: contactName,
          organization,
          phone,
          email,
          vehicle_class: vehicleClass,
          trip_type: tripType,
          pickup_zone: pickup,
          destination,
          trip_date: tripDate,
          time_window: timeWindow,
          notes: notes || null,
          source_url: sourceUrl,
          metadata: { userAgent },
        })
        .select('id, ref_code, created_at')
        .single();

      if (dbErr || !inserted) {
        console.error('[M87_DB_CLIENT_INSERT_ERROR]', dbErr);
        return NextResponse.json(
          { error: 'Could not save your charter request right now. Please try again.' },
          { status: 500 }
        );
      }

      const emailRes = await sendIntakeNotificationEmail({
        refCode: inserted.ref_code,
        recordId: inserted.id,
        kind: 'client_charter',
        headline: `Bus Request — ${organization} (${vehicleClass})`,
        summaryLine: `${contactName} requested a ${vehicleClass} from ${pickup} to ${destination} on ${tripDate}.`,
        replyTo: email,
        phone,
        submittedAt: inserted.created_at || submittedAt,
        notes,
        fields: [
          { label: 'Reference', value: inserted.ref_code },
          { label: 'Contact Name', value: contactName },
          { label: 'Organization', value: organization },
          { label: 'Phone / WhatsApp', value: phone, href: `tel:${phone.replace(/\s+/g, '')}` },
          { label: 'Work Email', value: email, href: `mailto:${email}` },
          { label: 'Vehicle Class', value: vehicleClass },
          { label: 'Charter Type', value: tripType },
          { label: 'Route', value: `${pickup} → ${destination}` },
          { label: 'Start Date', value: tripDate },
          { label: 'Time Window', value: timeWindow },
        ],
      });

      await supabase
        .from('m87_charter_requests')
        .update({
          email_notified: emailRes.success,
          email_message_id: emailRes.messageId || null,
          email_error: emailRes.success ? null : emailRes.error || 'Unknown email error',
        })
        .eq('id', inserted.id);

      console.log(
        '[M87_INTAKE_SAVED]',
        JSON.stringify({
          type: 'client_charter',
          id: inserted.id,
          ref: inserted.ref_code,
          emailNotified: emailRes.success,
          provider: emailRes.provider || null,
        })
      );

      return NextResponse.json({
        ok: true,
        id: inserted.id,
        ref: inserted.ref_code,
        stored: true,
        emailNotified: emailRes.success,
        contactEmail: CONTACT_EMAIL,
      });
    }

    // ------------------------------------------------------------------------
    // 2. FLEET PARTNER ONBOARDING ("List Your Fleet")
    // ------------------------------------------------------------------------
    const ownerName = clean(body.ownerName, 160);
    const companyName = clean(body.companyName, 200);
    const phone = clean(body.phone, 60);
    const email = clean(body.email, 200);
    const vehicleClass = clean(body.vehicleClass, 120);
    const fleetCountRaw = clean(String(body.fleetCount ?? ''), 10);
    const fleetCount = Number.parseInt(fleetCountRaw, 10);
    const licenseType = clean(body.licenseType, 140);
    const baseLocation = clean(body.baseLocation, 200);
    const idleWindows = clean(body.idleWindows, 160);
    const notes = clean(body.notes, 1500);

    if (
      !ownerName ||
      !companyName ||
      !phone ||
      !vehicleClass ||
      !licenseType ||
      !baseLocation ||
      !idleWindows ||
      !Number.isFinite(fleetCount) ||
      fleetCount < 1 ||
      fleetCount > 500
    ) {
      return NextResponse.json(
        { error: 'Please complete all required fleet onboarding fields.' },
        { status: 400 }
      );
    }

    if (email && !EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const refCode = makeRef('FLT');

    const { data: inserted, error: dbErr } = await supabase
      .from('m87_fleet_partners')
      .insert({
        ref_code: refCode,
        owner_name: ownerName,
        company_name: companyName,
        phone,
        email: email || null,
        vehicle_class: vehicleClass,
        fleet_count: fleetCount,
        license_type: licenseType,
        base_location: baseLocation,
        idle_windows: idleWindows,
        notes: notes || null,
        source_url: sourceUrl,
        metadata: { userAgent },
      })
      .select('id, ref_code, created_at')
      .single();

    if (dbErr || !inserted) {
      console.error('[M87_DB_FLEET_INSERT_ERROR]', dbErr);
      return NextResponse.json(
        { error: 'Could not save your fleet profile right now. Please try again.' },
        { status: 500 }
      );
    }

    const emailRes = await sendIntakeNotificationEmail({
      refCode: inserted.ref_code,
      recordId: inserted.id,
      kind: 'fleet_partner',
      headline: `Fleet Partner — ${companyName} (${fleetCount}× ${vehicleClass})`,
      summaryLine: `${ownerName} listed ${fleetCount}× ${vehicleClass} based in ${baseLocation} (${idleWindows}).`,
      replyTo: email || undefined,
      phone,
      submittedAt: inserted.created_at || submittedAt,
      notes,
      fields: [
        { label: 'Partner Ref', value: inserted.ref_code },
        { label: 'Owner / Manager', value: ownerName },
        { label: 'Company / SACCO', value: companyName },
        { label: 'Direct Phone', value: phone, href: `tel:${phone.replace(/\s+/g, '')}` },
        ...(email ? [{ label: 'Email', value: email, href: `mailto:${email}` }] : []),
        { label: 'Fleet Offered', value: `${fleetCount}× ${vehicleClass}` },
        { label: 'Licensing', value: licenseType },
        { label: 'Nairobi Base', value: baseLocation },
        { label: 'Open Windows', value: idleWindows },
      ],
    });

    await supabase
      .from('m87_fleet_partners')
      .update({
        email_notified: emailRes.success,
        email_message_id: emailRes.messageId || null,
        email_error: emailRes.success ? null : emailRes.error || 'Unknown email error',
      })
      .eq('id', inserted.id);

    console.log(
      '[M87_INTAKE_SAVED]',
      JSON.stringify({
        type: 'fleet_partner',
        id: inserted.id,
        ref: inserted.ref_code,
        emailNotified: emailRes.success,
        provider: emailRes.provider || null,
      })
    );

    return NextResponse.json({
      ok: true,
      id: inserted.id,
      ref: inserted.ref_code,
      stored: true,
      emailNotified: emailRes.success,
      contactEmail: CONTACT_EMAIL,
    });
  } catch (err) {
    console.error('[M87_INTAKE_ERROR]', err);
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
