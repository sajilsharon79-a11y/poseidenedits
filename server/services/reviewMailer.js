import nodemailer from 'nodemailer';
import { signReviewActionToken } from '../middleware/adminAuth.js';

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getTransporter() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass || user.includes('your-gmail') || pass.includes('your-16-char')) {
    return null;
  }
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user, pass },
  });
}

function resolvePublicBaseUrl(req) {
  const envUrl = (process.env.API_PUBLIC_URL || '').trim().replace(/\/+$/, '');
  if (envUrl) return envUrl;
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  const host = req.get('x-forwarded-host') || req.get('host');
  return host ? `${proto}://${host}` : 'http://localhost:5000';
}

export function renderModerationPage({
  title,
  heading,
  message,
  review,
  action,
  token,
  siteUrl = '/',
  isError = false,
}) {
  const accent = isError ? '#E5486D' : action === 'approved' ? '#4cc38a' : '#F4B8C4';
  const actionLabel = action === 'approved' ? 'Approve review' : 'Reject review';
  const confirmForm = token
    ? `
      <form method="POST" action="/api/reviews/moderate" style="margin-top:24px;display:flex;gap:12px;flex-wrap:wrap;">
        <input type="hidden" name="token" value="${escapeHtml(token)}" />
        <button type="submit" style="cursor:pointer;border:1px solid rgba(255,255,255,0.22);border-radius:10px;padding:12px 22px;font-size:14px;font-weight:600;color:#fff;background:${action === 'approved' ? '#9E1233' : '#27272A'};">
          Confirm: ${escapeHtml(actionLabel)}
        </button>
        <a href="${escapeHtml(siteUrl)}" style="text-decoration:none;border:1px solid rgba(255,255,255,0.16);border-radius:10px;padding:12px 18px;font-size:14px;font-weight:500;color:#e4e4e7;background:#18181b;">
          Cancel
        </a>
      </form>
    `
    : `
      <div style="margin-top:24px;">
        <a href="${escapeHtml(siteUrl)}" style="display:inline-block;text-decoration:none;border:1px solid rgba(255,255,255,0.22);border-radius:10px;padding:11px 20px;font-size:14px;font-weight:600;color:#fff;background:#9E1233;">
          Back to Poseiden Edits
        </a>
      </div>
    `;

  const reviewBlock = review
    ? `
      <div style="margin-top:20px;padding:16px;border-radius:12px;border:1px solid rgba(255,255,255,0.12);background:#09090B;">
        <div style="font-size:13px;color:#F4B8C4;margin-bottom:6px;">
          ${'★'.repeat(Math.max(1, Math.min(5, Number(review.rating) || 0)))} (${escapeHtml(review.rating)}/5) · ${escapeHtml(review.service)}
        </div>
        <div style="font-size:15px;font-weight:600;color:#fff;">
          ${escapeHtml(review.name)}${review.reviewer_email ? ` <span style="font-weight:400;font-size:13px;color:#a1a1aa;">(${escapeHtml(review.reviewer_email)})</span>` : ''}
        </div>
        <p style="margin:10px 0 0;font-size:14px;line-height:1.6;color:#e4e4e7;">
          &ldquo;${escapeHtml(review.comment)}&rdquo;
        </p>
        ${review.liked_most ? `<div style="margin-top:10px;font-size:12px;color:#a1a1aa;"><strong style="color:#F4B8C4;">Liked most:</strong> ${escapeHtml(review.liked_most)}</div>` : ''}
      </div>
    `
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — Poseiden Edits</title>
</head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#09090B;color:#F4F4F5;font-family:Inter,system-ui,-apple-system,sans-serif;">
  <main style="width:100%;max-width:520px;border-radius:18px;border:1px solid rgba(255,255,255,0.14);background:#141418;padding:32px;box-sizing:border-box;">
    <div style="font-size:11px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:${accent};">
      Poseiden Edits · Email Moderation
    </div>
    <h1 style="margin:10px 0 0;font-size:24px;font-weight:700;color:#fff;">
      ${escapeHtml(heading)}
    </h1>
    <p style="margin:10px 0 0;font-size:14px;line-height:1.6;color:#a1a1aa;">
      ${escapeHtml(message)}
    </p>
    ${reviewBlock}
    ${confirmForm}
  </main>
</body>
</html>`;
}

export async function sendReviewApprovalEmail({ review, req }) {
  const transporter = getTransporter();
  if (!transporter) {
    return { sent: false, reason: 'smtp-not-configured' };
  }

  const toEmail = process.env.CONTACT_TO || process.env.SMTP_USER;
  const baseUrl = resolvePublicBaseUrl(req);
  const approveToken = signReviewActionToken(review.id, 'approved');
  const rejectToken = signReviewActionToken(review.id, 'rejected');

  const approveUrl = `${baseUrl}/api/reviews/moderate?token=${encodeURIComponent(approveToken)}`;
  const rejectUrl = `${baseUrl}/api/reviews/moderate?token=${encodeURIComponent(rejectToken)}`;
  const stars = '★'.repeat(Math.max(1, Math.min(5, Number(review.rating) || 0)));

  const textBody = [
    'New client review submitted on Poseiden Edits',
    '',
    `Name: ${review.name}`,
    `Email: ${review.reviewer_email || '(not provided)'}`,
    `Service: ${review.service}`,
    `Rating: ${review.rating}/5 (${stars})`,
    `Would recommend: ${review.would_recommend ? 'Yes' : 'No'}`,
    `Liked most: ${review.liked_most}`,
    `Could improve: ${review.could_be_better || '—'}`,
    '',
    'Comment:',
    review.comment,
    '',
    `Approve review (expires in 7 days): ${approveUrl}`,
    `Reject review (expires in 7 days): ${rejectUrl}`,
  ].join('\n');

  const htmlBody = `
  <div style="background:#09090B;padding:28px;font-family:Inter,system-ui,-apple-system,sans-serif;color:#F4F4F5;">
    <div style="max-width:560px;margin:0 auto;border-radius:16px;border:1px solid #27272A;background:#141418;padding:28px;">
      <div style="font-size:11px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:#F4B8C4;">
        Poseiden Edits · New Review Pending
      </div>
      <h2 style="margin:8px 0 4px;font-size:22px;color:#FFFFFF;">
        ${escapeHtml(review.name)} rated ${escapeHtml(review.rating)}/5
      </h2>
      <p style="margin:0 0 18px;font-size:13px;color:#A1A1AA;">
        ${stars} · ${escapeHtml(review.service)} · Recommend: ${review.would_recommend ? 'Yes' : 'No'}
      </p>

      <div style="padding:14px 16px;border-radius:10px;background:#09090B;border:1px solid #27272A;font-size:13px;line-height:1.6;">
        <div style="margin-bottom:8px;color:#A1A1AA;"><strong style="color:#FFFFFF;">Client email:</strong> ${escapeHtml(review.reviewer_email || '—')}</div>
        <div style="margin-bottom:8px;color:#E4E4E7;">&ldquo;${escapeHtml(review.comment)}&rdquo;</div>
        <div style="margin-bottom:4px;color:#A1A1AA;"><strong style="color:#F4B8C4;">Liked most:</strong> ${escapeHtml(review.liked_most)}</div>
        <div style="color:#A1A1AA;"><strong style="color:#F4B8C4;">Could improve:</strong> ${escapeHtml(review.could_be_better || '—')}</div>
      </div>

      <div style="margin-top:22px;">
        <a href="${escapeHtml(approveUrl)}" style="display:inline-block;margin-right:10px;padding:12px 22px;border-radius:10px;background:#9E1233;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;">
          Approve Review
        </a>
        <a href="${escapeHtml(rejectUrl)}" style="display:inline-block;padding:12px 22px;border-radius:10px;background:#27272A;border:1px solid #3F3F46;color:#E4E4E7;text-decoration:none;font-size:14px;font-weight:600;">
          Reject Review
        </a>
      </div>

      <p style="margin:18px 0 0;font-size:11px;color:#71717A;">
        These signed links expire in 7 days and only moderate this single review. Clicking opens a confirmation page before updating status.
      </p>
    </div>
  </div>`;

  await transporter.sendMail({
    from: `"Poseiden Edits Reviews" <${process.env.SMTP_USER}>`,
    to: toEmail,
    replyTo: review.reviewer_email || undefined,
    subject: `[Review Approval] ${review.rating}/5 from ${review.name} — ${review.service}`,
    text: textBody,
    html: htmlBody,
  });

  return { sent: true };
}
