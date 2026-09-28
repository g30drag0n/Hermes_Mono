import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { Resend } from 'resend';

interface QuotePayload {
  firstName: string;
  lastName:  string;
  email:     string;
  company:   string;
  stores?:   string | number;
  message?:  string;
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function requestQuote(
  request:  HttpRequest,
  context:  InvocationContext
): Promise<HttpResponseInit> {

  // Pre-flight
  if (request.method === 'OPTIONS') {
    return { status: 204, headers: CORS_HEADERS };
  }

  let body: QuotePayload;
  try {
    body = await request.json() as QuotePayload;
  } catch {
    return { status: 400, headers: CORS_HEADERS, jsonBody: { error: 'Invalid JSON' } };
  }

  const { firstName, lastName, email, company, stores, message } = body;

  if (!firstName || !lastName || !email || !company) {
    return {
      status: 400,
      headers: CORS_HEADERS,
      jsonBody: { error: 'firstName, lastName, email, and company are required.' }
    };
  }

  const apiKey     = process.env['RESEND_API_KEY']  ?? '';
  const notifyTo   = process.env['NOTIFY_EMAIL']    ?? '';
  const fromEmail  = process.env['FROM_EMAIL']      ?? 'Astrolabe <no-reply@wandrellabs.com>';

  if (!apiKey || apiKey.startsWith('re_REPLACE')) {
    context.warn('RESEND_API_KEY is not configured — email not sent.');
    return {
      status: 200,
      headers: CORS_HEADERS,
      jsonBody: { ok: true, warning: 'Email skipped (API key not set)' }
    };
  }

  const resend = new Resend(apiKey);

  const htmlBody = `
<table style="font-family:sans-serif;font-size:14px;line-height:1.6;color:#111;max-width:600px">
  <tr><td style="padding:24px 0 8px">
    <strong style="font-size:18px">New Quote Request — Astrolabe</strong>
  </td></tr>
  <tr><td style="border-top:2px solid #e5e7eb;padding-top:16px">
    <p><strong>Name:</strong> ${firstName} ${lastName}</p>
    <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
    <p><strong>Company:</strong> ${company}</p>
    <p><strong>Facilities:</strong> ${stores ?? '—'}</p>
    <p><strong>Message:</strong><br>${message ? message.replace(/\n/g, '<br>') : '—'}</p>
  </td></tr>
  <tr><td style="padding-top:24px;font-size:12px;color:#6b7280;border-top:1px solid #e5e7eb">
    Sent from the Astrolabe landing page request form.
  </td></tr>
</table>
`.trim();

  try {
    await resend.emails.send({
      from:    fromEmail,
      to:      notifyTo,
      replyTo: email,
      subject: `Quote Request — ${firstName} ${lastName} · ${company}`,
      html:    htmlBody,
    });

    context.log(`Quote request sent for ${email} / ${company}`);
    return { status: 200, headers: CORS_HEADERS, jsonBody: { ok: true } };

  } catch (err) {
    context.error('Resend error:', err);
    return {
      status: 500,
      headers: CORS_HEADERS,
      jsonBody: { error: 'Email delivery failed. Please try again.' }
    };
  }
}

app.http('requestQuote', {
  methods:   ['POST', 'OPTIONS'],
  authLevel: 'anonymous',
  handler:   requestQuote,
});
