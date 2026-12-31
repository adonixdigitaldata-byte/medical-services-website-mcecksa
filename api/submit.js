'use strict';

const nodemailer = require('nodemailer');

// Allowed origins (defaults to MCE Care production domains + localhost for testing)
const DEFAULT_ORIGINS = [
  'https://www.mceccare.com',
  'https://mceccare.com',
  'http://localhost:3000',
  'http://127.0.0.1:8000'
];

const ALLOWED_SERVICES = new Set([
  'Home Nursing',
  'Home Physiotherapy',
  'Home Laboratory Tests',
  'Doctor Home Visit',
  'Elderly Care',
  'Other Healthcare Services'
]);

const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_MAX_REQUESTS = 5;
const ipHits = new Map();

function cleanHeader(str) {
  return String(str || '').replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeSaudiPhone(raw) {
  const digits = String(raw || '').replace(/[\s\-().]/g, '');
  if (/^05\d{8}$/.test(digits)) return '+966' + digits.slice(1);
  if (/^5\d{8}$/.test(digits)) return '+966' + digits;
  if (/^\+9665\d{8}$/.test(digits)) return digits;
  if (/^9665\d{8}$/.test(digits)) return '+' + digits;
  if (/^009665\d{8}$/.test(digits)) return '+966' + digits.slice(5);
  return null;
}

function isValidEmail(raw) {
  if (!raw) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw) && !/[\r\n]/.test(raw);
}

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) return xff.split(',')[0].trim();
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  const list = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (list.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, list);
    return true;
  }
  list.push(now);
  ipHits.set(ip, list);
  return false;
}

function isAllowedOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // Same-origin non-CORS or curl without Origin
  const envOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const allow = envOrigins.length ? envOrigins : DEFAULT_ORIGINS;
  return allow.includes(origin);
}

function formatRiyadhTime() {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Riyadh',
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(new Date()) + ' (Asia/Riyadh)';
  } catch (e) {
    return new Date().toISOString();
  }
}

function buildEmailContent(data) {
  const isBooking = data.formType === 'booking';
  const subject = isBooking
    ? 'New Home Healthcare Booking Request – MCE Care'
    : 'New Website Enquiry – MCE Care';

  const rows = [
    ['Form Type', isBooking ? 'Book a Home Visit (Form A)' : 'General Enquiry (Form B)'],
    ['Full Name', data.fullName],
    ['Mobile Number', data.mobile]
  ];

  if (data.email) rows.push(['Email Address', data.email]);
  if (isBooking && data.service) rows.push(['Requested Service', data.service]);
  if (isBooking && data.district) rows.push(['District / Location', data.district]);
  if (isBooking && data.requirements) rows.push(['Additional Requirements', data.requirements]);
  if (!isBooking && data.message) rows.push(['Message', data.message]);

  rows.push(['Submission Time', data.submittedAt]);
  rows.push(['Language', data.language === 'ar' ? 'Arabic (AR)' : 'English (EN)']);
  if (data.sourceUrl) rows.push(['Source Page URL', data.sourceUrl]);

  if (data.utmEntries.length) {
    rows.push(['UTM Parameters', data.utmEntries.map(([k, v]) => `${k}=${v}`).join(' | ')]);
  }

  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n');

  const htmlRows = rows
    .map(
      ([k, v]) =>
        `<tr>
          <td style="padding:10px 14px;border-bottom:1px solid #e6eceb;font-weight:700;color:#0b3d3f;width:36%;vertical-align:top;">${escapeHtml(k)}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #e6eceb;color:#163031;vertical-align:top;white-space:pre-line;">${escapeHtml(v)}</td>
        </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px;background:#f5f7f6;font-family:Arial,Helvetica,sans-serif;color:#163031;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #dce5e3;border-radius:12px;overflow:hidden;">
    <tr>
      <td style="background:#0b3d3f;padding:18px 22px;color:#ffffff;">
        <div style="font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#e3be6f;font-weight:700;">MCE Care Website</div>
        <div style="font-size:20px;font-weight:700;margin-top:4px;">${escapeHtml(subject)}</div>
      </td>
    </tr>
    <tr>
      <td style="padding:18px 22px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;font-size:14px;line-height:1.5;">
          ${htmlRows}
        </table>
      </td>
    </tr>
    <tr>
      <td style="background:#f5f7f6;padding:12px 22px;font-size:12px;color:#5b7071;">
        Sent securely via MCE Care website form handler. Do not reply directly unless a visitor email is listed above.
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST || '';
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = process.env.SMTP_USER || '';
  const pass = process.env.SMTP_PASS || '';
  const fromEmail = process.env.SMTP_FROM_EMAIL || user;
  const fromName = cleanHeader(process.env.SMTP_FROM_NAME || 'MCE Care Website');
  const toEmail = process.env.SMTP_TO_EMAIL || 'contactus@mceccare.com';

  const configured = Boolean(host && user && pass && fromEmail && toEmail);
  return { configured, host, port, secure, user, pass, fromEmail, fromName, toEmail };
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  if (!isAllowedOrigin(req)) {
    return res.status(403).json({ ok: false, error: 'Origin not allowed.' });
  }

  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Too many requests. Please try again shortly.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (e) {
      return res.status(400).json({ ok: false, error: 'Invalid JSON payload.' });
    }
  }
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ ok: false, error: 'Invalid request payload.' });
  }

  // Honeypot check (return silent 200 to bots without sending mail)
  if (String(body.website_url || '').trim() !== '') {
    return res.status(200).json({ ok: true });
  }

  // Minimum fill time check (bots submitting < 1.5s after page load)
  const ts = Number(body._ts || 0);
  if (ts > 0 && Date.now() - ts < 1500) {
    return res.status(200).json({ ok: true });
  }

  const lang = body.language === 'ar' ? 'ar' : 'en';
  const formType = body.form_type === 'enquiry' ? 'enquiry' : 'booking';

  const fullName = cleanHeader(body.full_name).slice(0, 120);
  const mobile = normalizeSaudiPhone(body.mobile);
  const email = cleanHeader(body.email).slice(0, 160);
  const service = cleanHeader(body.service).slice(0, 80);
  const district = cleanHeader(body.district).slice(0, 140);
  const requirements = String(body.requirements || '').trim().slice(0, 1000);
  const message = String(body.message || '').trim().slice(0, 1500);
  const sourceUrl = cleanHeader(body.source_url).slice(0, 300);

  if (fullName.length < 2) {
    return res.status(400).json({ ok: false, error: lang === 'ar' ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your full name.' });
  }
  if (!mobile) {
    return res.status(400).json({ ok: false, error: lang === 'ar' ? 'يرجى إدخال رقم جوال سعودي صحيح.' : 'Please enter a valid Saudi mobile number.' });
  }

  if (formType === 'booking') {
    if (!ALLOWED_SERVICES.has(service)) {
      return res.status(400).json({ ok: false, error: lang === 'ar' ? 'يرجى اختيار خدمة صحيحة.' : 'Please select a valid service.' });
    }
    if (district.length < 2) {
      return res.status(400).json({ ok: false, error: lang === 'ar' ? 'يرجى إدخال الحي أو الموقع في جدة.' : 'Please enter your district or location in Jeddah.' });
    }
  } else {
    if (email && !isValidEmail(email)) {
      return res.status(400).json({ ok: false, error: lang === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.' });
    }
    if (message.length < 5) {
      return res.status(400).json({ ok: false, error: lang === 'ar' ? 'يرجى كتابة رسالتك.' : 'Please enter your message.' });
    }
  }

  const utmEntries = [];
  if (body.utm && typeof body.utm === 'object') {
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach((k) => {
      const val = cleanHeader(body.utm[k]).slice(0, 120);
      if (val) utmEntries.push([k, val]);
    });
  }

  const smtp = getSmtpConfig();
  if (!smtp.configured) {
    return res.status(503).json({
      ok: false,
      error:
        lang === 'ar'
          ? 'خدمة إرسال البريد الإلكتروني غير مفعّلة بعد. يرجى التواصل معنا مباشرة عبر 050 022 9901.'
          : 'Email delivery is not configured yet. Please call or WhatsApp us on +966 50 022 9901.'
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: {
        user: smtp.user,
        pass: smtp.pass
      }
    });

    const emailContent = buildEmailContent({
      formType,
      fullName,
      mobile,
      email,
      service,
      district,
      requirements,
      message,
      language: lang,
      sourceUrl,
      utmEntries,
      submittedAt: formatRiyadhTime()
    });

    const mailOptions = {
      from: `"${smtp.fromName}" <${smtp.fromEmail}>`,
      to: smtp.toEmail,
      subject: emailContent.subject,
      text: emailContent.text,
      html: emailContent.html
    };

    if (email && isValidEmail(email)) {
      mailOptions.replyTo = email;
    }

    await transporter.sendMail(mailOptions);
    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error:
        lang === 'ar'
          ? 'تعذر إرسال طلبك حالياً. يرجى المحاولة مرة أخرى أو الاتصال بنا على +966 50 022 9901.'
          : 'We could not send your request right now. Please try again or call us on +966 50 022 9901.'
    });
  }
};
