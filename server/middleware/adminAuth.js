import crypto from 'node:crypto';

export const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
export const REVIEW_ACTION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export function isAdminConfigured() {
  const pw = process.env.ADMIN_PASSWORD;
  return Boolean(pw && !pw.includes('change-this'));
}

function getTokenSecret() {
  if (process.env.ADMIN_TOKEN_SECRET) {
    return process.env.ADMIN_TOKEN_SECRET;
  }
  const base = process.env.ADMIN_PASSWORD || 'poseiden-local-dev-secret';
  return crypto.createHash('sha256').update(`poseiden-admin:${base}`).digest('hex');
}

export function verifyAdminPassword(candidate) {
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (!isAdminConfigured()) return false;

  const supplied = Buffer.from(String(candidate || ''));
  const expected = Buffer.from(String(configuredPassword));
  return (
    supplied.length === expected.length &&
    crypto.timingSafeEqual(supplied, expected)
  );
}

export function signAdminToken() {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', getTokenSecret())
    .update(payload)
    .digest('base64url');

  return `${payload}.${sig}`;
}

export function verifyAdminToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return false;
  }
  const [payloadB64, sigB64] = token.split('.');
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = crypto
    .createHmac('sha256', getTokenSecret())
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf-8')
    );
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function signReviewActionToken(reviewId, action) {
  if (!reviewId || (action !== 'approved' && action !== 'rejected')) {
    throw new Error('Invalid review action token parameters');
  }

  const payload = Buffer.from(
    JSON.stringify({
      purpose: 'review-moderation',
      reviewId,
      action,
      exp: Date.now() + REVIEW_ACTION_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', getTokenSecret())
    .update(payload)
    .digest('base64url');

  return `${payload}.${sig}`;
}

export function verifyReviewActionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return null;
  }
  const [payloadB64, sigB64] = token.split('.');
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto
    .createHmac('sha256', getTokenSecret())
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf-8')
    );
    if (
      parsed.purpose !== 'review-moderation' ||
      !parsed.reviewId ||
      (parsed.action !== 'approved' && parsed.action !== 'rejected') ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }
    return { reviewId: parsed.reviewId, action: parsed.action };
  } catch {
    return null;
  }
}

export function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!verifyAdminToken(token)) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized. Please sign in on the admin platform.',
    });
  }
  return next();
}
