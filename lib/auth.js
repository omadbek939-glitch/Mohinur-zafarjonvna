import crypto from 'node:crypto';

const COOKIE_NAME = 'mohinur_admin';
const SESSION_SECONDS = 8 * 60 * 60;
const attempts = new Map();

function digest(value, secret = process.env.SESSION_SECRET || '') {
  return crypto.createHmac('sha256', secret).update(String(value)).digest();
}

export function safeEqual(left, right) {
  const a = crypto.createHash('sha256').update(String(left ?? '')).digest();
  const b = crypto.createHash('sha256').update(String(right ?? '')).digest();
  return crypto.timingSafeEqual(a, b);
}

export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try { return new URL(origin).host === new URL(request.url).host; }
  catch { return false; }
}

function cookieValue(request) {
  const cookieHeader = request.headers.get('cookie') || '';
  for (const part of cookieHeader.split(';')) {
    const index = part.indexOf('=');
    if (index >= 0 && part.slice(0, index).trim() === COOKIE_NAME) {
      try { return decodeURIComponent(part.slice(index + 1).trim()); } catch { return ''; }
    }
  }
  return '';
}

export function isAdmin(request) {
  const token = cookieValue(request).split('.');
  if (token.length !== 3 || !process.env.SESSION_SECRET) return false;
  const payload = `${token[0]}.${token[1]}`;
  const expires = Number(token[0]);
  if (!Number.isFinite(expires) || expires <= Math.floor(Date.now() / 1000)) return false;
  return safeEqual(token[2], digest(payload).toString('base64url'));
}

function secureCookie(request) {
  return process.env.NODE_ENV === 'production' || new URL(request.url).protocol === 'https:';
}

export function createSessionCookie(request) {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const payload = `${expires}.${crypto.randomBytes(24).toString('base64url')}`;
  const token = `${payload}.${digest(payload).toString('base64url')}`;
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_SECONDS}${secureCookie(request) ? '; Secure' : ''}`;
}

export function clearSessionCookie(request) {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secureCookie(request) ? '; Secure' : ''}`;
}

export function checkLoginRateLimit(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const record = attempts.get(ip);
  if (!record || now - record.started > 15 * 60 * 1000) {
    attempts.set(ip, { started: now, count: 1 });
    return false;
  }
  record.count += 1;
  return record.count > 8;
}
