import { NextResponse } from 'next/server';

const CONTACT_EMAIL = process.env.CONTACT_EMAIL || 'm87@bld.co.ke';

type ClientCharterPayload = {
  type: 'client_charter';
  contactName: string;
  organization: string;
  phone: string;
  email: string;
  vehicleClass: string;
  tripType: string;
  pickup: string;
  destination: string;
  tripDate: string;
  timeWindow: string;
  notes?: string;
};

type FleetPartnerPayload = {
  type: 'fleet_partner';
  ownerName: string;
  companyName: string;
  phone: string;
  email?: string;
  vehicleClass: string;
  fleetCount: string;
  licenseType: string;
  baseLocation: string;
  idleWindows: string;
  notes?: string;
};

type IntakePayload = ClientCharterPayload | FleetPartnerPayload;

function clean(val: unknown): string {
  return typeof val === 'string' ? val.trim().slice(0, 1200) : '';
}

function makeRef(prefix: 'REQ' | 'FLT'): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `M87-${prefix}-${num}`;
}

async function forwardViaResend(subject: string, text: string, replyTo?: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  const from = process.env.RESEND_FROM || 'M87 Dispatch <onboarding@resend.dev>';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [CONTACT_EMAIL],
      subject,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    console.error('[M87_RESEND_ERROR]', res.status, errBody);
    return false;
  }
  return true;
}

async function forwardViaWebhook(record: Record<string, unknown>): Promise<boolean> {
  const webhookUrl = process.env.LEAD_WEBHOOK_URL;
  if (!webhookUrl) return false;

  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(record),
  });
  return res.ok;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;

    if (body.type !== 'client_charter' && body.type !== 'fleet_partner') {
      return NextResponse.json({ error: 'Invalid inquiry type.' }, { status: 400 });
    }

    const submittedAt = new Date().toISOString();

    if (body.type === 'client_charter') {
      const contactName = clean(body.contactName);
      const organization = clean(body.organization);
      const phone = clean(body.phone);
      const email = clean(body.email);
      const vehicleClass = clean(body.vehicleClass);
      const tripType = clean(body.tripType);
      const pickup = clean(body.pickup);
      const destination = clean(body.destination);
      const tripDate = clean(body.tripDate);
      const timeWindow = clean(body.timeWindow);
      const notes = clean(body.notes);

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
        return NextResponse.json({ error: 'Please complete all required charter fields.' }, { status: 400 });
      }

      const ref = makeRef('REQ');
      const record = {
        ref,
        type: 'client_charter' as const,
        submittedAt,
        contactName,
        organization,
        phone,
        email,
        vehicleClass,
        tripType,
        pickup,
        destination,
        tripDate,
        timeWindow,
        notes,
      };

      console.log('[M87_INTAKE]', JSON.stringify(record));

      const subject = `[${ref}] Charter Request — ${organization} (${vehicleClass})`;
      const summary = [
        `Reference: ${ref}`,
        `Contact: ${contactName} (${organization})`,
        `Phone: ${phone}`,
        `Email: ${email}`,
        `Vehicle: ${vehicleClass}`,
        `Purpose: ${tripType}`,
        `Route: ${pickup} -> ${destination}`,
        `Schedule: ${tripDate} | ${timeWindow}`,
        notes ? `Notes: ${notes}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const sentEmail = await forwardViaResend(subject, summary, email);
      const sentWebhook = !sentEmail ? await forwardViaWebhook(record) : false;

      return NextResponse.json({
        ok: true,
        ref,
        contactEmail: CONTACT_EMAIL,
        delivery: sentEmail ? 'email' : sentWebhook ? 'webhook' : 'logged',
        record,
      });
    }

    // Fleet partner onboarding
    const ownerName = clean(body.ownerName);
    const companyName = clean(body.companyName);
    const phone = clean(body.phone);
    const email = clean(body.email);
    const vehicleClass = clean(body.vehicleClass);
    const fleetCount = clean(body.fleetCount);
    const licenseType = clean(body.licenseType);
    const baseLocation = clean(body.baseLocation);
    const idleWindows = clean(body.idleWindows);
    const notes = clean(body.notes);

    if (
      !ownerName ||
      !companyName ||
      !phone ||
      !vehicleClass ||
      !fleetCount ||
      !licenseType ||
      !baseLocation ||
      !idleWindows
    ) {
      return NextResponse.json({ error: 'Please complete all required fleet fields.' }, { status: 400 });
    }

    const ref = makeRef('FLT');
    const record = {
      ref,
      type: 'fleet_partner' as const,
      submittedAt,
      ownerName,
      companyName,
      phone,
      email,
      vehicleClass,
      fleetCount,
      licenseType,
      baseLocation,
      idleWindows,
      notes,
    };

    console.log('[M87_INTAKE]', JSON.stringify(record));

    const subject = `[${ref}] Fleet Onboarding — ${companyName} (${fleetCount}x ${vehicleClass})`;
    const summary = [
      `Reference: ${ref}`,
      `Owner/Manager: ${ownerName} (${companyName})`,
      `Phone: ${phone}`,
      email ? `Email: ${email}` : '',
      `Fleet: ${fleetCount}x ${vehicleClass}`,
      `Licensing: ${licenseType}`,
      `Base: ${baseLocation}`,
      `Open Windows: ${idleWindows}`,
      notes ? `Notes: ${notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const sentEmail = await forwardViaResend(subject, summary, email || undefined);
    const sentWebhook = !sentEmail ? await forwardViaWebhook(record) : false;

    return NextResponse.json({
      ok: true,
      ref,
      contactEmail: CONTACT_EMAIL,
      delivery: sentEmail ? 'email' : sentWebhook ? 'webhook' : 'logged',
      record,
    });
  } catch (err) {
    console.error('[M87_INTAKE_ERROR]', err);
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
