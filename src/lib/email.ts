import nodemailer from 'nodemailer';

export interface IntakeEmailField {
  label: string;
  value: string;
  href?: string;
}

export interface SendIntakeEmailInput {
  refCode: string;
  recordId: string;
  kind: 'client_charter' | 'fleet_partner';
  headline: string;
  summaryLine: string;
  replyTo?: string;
  phone?: string;
  submittedAt: string;
  fields: IntakeEmailField[];
  notes?: string;
}

export interface EmailDispatchResult {
  success: boolean;
  provider?: 'smtp' | 'brevo_api';
  messageId?: string;
  error?: string;
}

let cachedTransporter: nodemailer.Transporter | null = null;

function sanitizeHeader(input: string): string {
  return String(input || '').replace(/[\r\n]/g, '').trim();
}

function escapeHtml(input: string): string {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toKenyaWhatsAppUrl(phone: string, prefill: string): string | null {
  const digits = phone.replace(/[^\d]/g, '');
  if (!digits) return null;
  let normalized = digits;
  if (normalized.startsWith('0') && normalized.length === 10) {
    normalized = `254${normalized.slice(1)}`;
  } else if (normalized.startsWith('7') && normalized.length === 9) {
    normalized = `254${normalized}`;
  }
  if (normalized.length < 9) return null;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(prefill)}`;
}

function getSmtpConfig() {
  return {
    host: process.env.SMTP_HOST || 'smtp-relay.brevo.com',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASSWORD || '',
    fromEmail: process.env.SMTP_FROM_EMAIL || 'hello@caseshow.info',
    fromName: process.env.SMTP_FROM_NAME || 'M87 Charters Dispatch',
    toEmail: process.env.CONTACT_EMAIL || 'm87@bld.co.ke',
  };
}

function getTransporter(): nodemailer.Transporter {
  if (cachedTransporter) return cachedTransporter;
  const cfg = getSmtpConfig();
  if (!cfg.user || !cfg.pass) {
    throw new Error('SMTP credentials (SMTP_USER / SMTP_PASSWORD) are not configured.');
  }
  cachedTransporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.port === 465,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
    tls: {
      rejectUnauthorized: true,
      minVersion: 'TLSv1.2',
    },
  });
  return cachedTransporter;
}

function buildFormspreeStyleEmail(input: SendIntakeEmailInput): {
  subject: string;
  html: string;
  text: string;
} {
  const isClient = input.kind === 'client_charter';
  const badgeLabel = isClient ? 'NEW CHARTER REQUEST' : 'NEW FLEET PARTNER';
  const accentColor = isClient ? '#E49B23' : '#10B981';
  const subject = `[${input.refCode}] ${input.headline}`;

  const eatTimestamp = new Date(input.submittedAt).toLocaleString('en-KE', {
    timeZone: 'Africa/Nairobi',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const waLink = input.phone
    ? toKenyaWhatsAppUrl(
        input.phone,
        isClient
          ? `Hello! Following up from M87 Charters regarding your charter request ${input.refCode}.`
          : `Hello! Following up from M87 Charters regarding your fleet onboarding ${input.refCode}.`
      )
    : null;

  const rowsHtml = input.fields
    .filter((f) => f.value.trim().length > 0)
    .map((f) => {
      const valHtml = f.href
        ? `<a href="${escapeHtml(f.href)}" style="color:#101318;text-decoration:underline;">${escapeHtml(f.value)}</a>`
        : escapeHtml(f.value);
      return `
        <tr>
          <td style="padding:11px 14px;border-bottom:1px solid #EAE5DC;color:#5A6270;font-size:12px;font-family:'IBM Plex Mono',Menlo,Consolas,monospace;text-transform:uppercase;letter-spacing:0.06em;width:170px;vertical-align:top;">
            ${escapeHtml(f.label)}
          </td>
          <td style="padding:11px 14px;border-bottom:1px solid #EAE5DC;color:#101318;font-size:14px;font-weight:600;vertical-align:top;">
            ${valHtml}
          </td>
        </tr>
      `;
    })
    .join('');

  const notesHtml = input.notes?.trim()
    ? `
      <div style="margin:20px 0 0;padding:16px 18px;background:#F4F1EA;border-left:3px solid ${accentColor};border-radius:6px;">
        <div style="font-size:11px;font-family:'IBM Plex Mono',Menlo,Consolas,monospace;text-transform:uppercase;letter-spacing:0.08em;color:#5A6270;margin-bottom:6px;">
          Notes / Details
        </div>
        <div style="font-size:14px;line-height:1.55;color:#101318;white-space:pre-wrap;">${escapeHtml(input.notes.trim())}</div>
      </div>
    `
    : '';

  const actionButtons: string[] = [];
  if (waLink) {
    actionButtons.push(
      `<a href="${escapeHtml(waLink)}" style="display:inline-block;background:#E49B23;color:#080A0E;text-decoration:none;font-weight:700;font-size:13px;padding:11px 18px;border-radius:999px;margin-right:10px;">Reply on WhatsApp &rarr;</a>`
    );
  }
  if (input.replyTo) {
    actionButtons.push(
      `<a href="mailto:${escapeHtml(input.replyTo)}?subject=${encodeURIComponent(`Re: ${subject}`)}" style="display:inline-block;background:#101318;color:#F4F1EA;text-decoration:none;font-weight:600;font-size:13px;padding:11px 18px;border-radius:999px;">Email Submitter</a>`
    );
  }

  const html = `
<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px 12px;background:#F2EEE7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#101318;">
  <div style="max-width:620px;margin:0 auto;background:#FFFFFF;border-radius:12px;overflow:hidden;border:1px solid #DDD6CA;">
    <div style="background:#07090D;padding:24px 28px;border-bottom:3px solid ${accentColor};">
      <div style="font-size:11px;font-family:'IBM Plex Mono',Menlo,Consolas,monospace;letter-spacing:0.14em;color:${accentColor};margin-bottom:8px;">
        M87 CHARTERS &middot; ${badgeLabel}
      </div>
      <div style="font-size:22px;font-weight:700;color:#F4F1EA;line-height:1.25;">
        ${escapeHtml(input.headline)}
      </div>
      <div style="font-size:13px;color:#98A2B3;margin-top:6px;">
        ${escapeHtml(input.summaryLine)}
      </div>
    </div>

    <div style="padding:24px 28px;">
      <table style="width:100%;border-collapse:collapse;border:1px solid #EAE5DC;border-radius:8px;overflow:hidden;">
        ${rowsHtml}
      </table>

      ${notesHtml}

      ${
        actionButtons.length > 0
          ? `<div style="margin-top:24px;">${actionButtons.join('')}</div>`
          : ''
      }

      <div style="margin-top:28px;padding-top:16px;border-top:1px solid #EAE5DC;font-size:11px;font-family:'IBM Plex Mono',Menlo,Consolas,monospace;color:#7A8291;line-height:1.6;">
        REF: ${escapeHtml(input.refCode)} &middot; DB ID: ${escapeHtml(input.recordId)}<br/>
        RECEIVED: ${escapeHtml(eatTimestamp)} (EAT) &middot; SOURCE: m87.bld.co.ke
      </div>
    </div>
  </div>
</body>
</html>`.trim();

  const textLines = [
    `M87 CHARTERS — ${badgeLabel}`,
    `${input.headline}`,
    `${input.summaryLine}`,
    '',
    '----------------------------------------',
    ...input.fields
      .filter((f) => f.value.trim().length > 0)
      .map((f) => `${f.label}: ${f.value}`),
    ...(input.notes?.trim() ? ['', `Notes:\n${input.notes.trim()}`] : []),
    '----------------------------------------',
    `Reference: ${input.refCode}`,
    `Database ID: ${input.recordId}`,
    `Received: ${eatTimestamp} (EAT)`,
    ...(waLink ? [`WhatsApp: ${waLink}`] : []),
  ];

  return {
    subject: sanitizeHeader(subject),
    html,
    text: textLines.join('\n'),
  };
}

async function sendViaBrevoApi(params: {
  to: string;
  fromEmail: string;
  fromName: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
}): Promise<EmailDispatchResult> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    return { success: false, error: 'BREVO_API_KEY is not configured.' };
  }

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { email: params.fromEmail, name: params.fromName },
      to: [{ email: params.to }],
      ...(params.replyTo ? { replyTo: { email: params.replyTo } } : {}),
      subject: params.subject,
      htmlContent: params.html,
      textContent: params.text,
      tags: ['m87-charters', 'intake-alert'],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    return { success: false, error: `Brevo API ${res.status}: ${errText}` };
  }

  const data = (await res.json()) as { messageId?: string };
  return { success: true, provider: 'brevo_api', messageId: data.messageId || '' };
}

export async function sendIntakeNotificationEmail(
  input: SendIntakeEmailInput
): Promise<EmailDispatchResult> {
  const cfg = getSmtpConfig();
  const { subject, html, text } = buildFormspreeStyleEmail(input);
  const replyTo = input.replyTo ? sanitizeHeader(input.replyTo) : undefined;

  // Primary path: Brevo SMTP relay via Nodemailer (matching chateasy's email stack)
  if (cfg.user && cfg.pass) {
    try {
      const transporter = getTransporter();
      const info = await transporter.sendMail({
        from: `"${sanitizeHeader(cfg.fromName)}" <${sanitizeHeader(cfg.fromEmail)}>`,
        to: sanitizeHeader(cfg.toEmail),
        replyTo: replyTo || sanitizeHeader(cfg.fromEmail),
        subject,
        html,
        text,
        headers: {
          'X-Mailin-Tag': `m87-${input.kind}`,
        },
      });
      return {
        success: true,
        provider: 'smtp',
        messageId: info.messageId || '',
      };
    } catch (smtpErr) {
      const smtpMsg = smtpErr instanceof Error ? smtpErr.message : String(smtpErr);
      console.error('[M87_EMAIL_SMTP_ERROR]', smtpMsg);

      // Automatic fallback to Brevo Transactional REST API if available
      if (process.env.BREVO_API_KEY) {
        const apiRes = await sendViaBrevoApi({
          to: cfg.toEmail,
          fromEmail: cfg.fromEmail,
          fromName: cfg.fromName,
          replyTo,
          subject,
          html,
          text,
        });
        if (apiRes.success) return apiRes;
        return { success: false, error: `SMTP failed (${smtpMsg}); ${apiRes.error}` };
      }

      return { success: false, error: smtpMsg };
    }
  }

  // Fallback if only BREVO_API_KEY is configured
  if (process.env.BREVO_API_KEY) {
    return sendViaBrevoApi({
      to: cfg.toEmail,
      fromEmail: cfg.fromEmail,
      fromName: cfg.fromName,
      replyTo,
      subject,
      html,
      text,
    });
  }

  return {
    success: false,
    error: 'No email credentials configured (SMTP_USER/SMTP_PASSWORD or BREVO_API_KEY).',
  };
}
