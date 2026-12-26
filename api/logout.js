import { clearSessionCookie, sameOrigin } from '../lib/auth.js';

export function POST(request) {
  if (!sameOrigin(request)) return Response.json({ error: 'So‘rov manbasi tekshiruvdan o‘tmadi.' }, { status: 403 });
  return Response.json({ authenticated: false }, { headers: { 'Set-Cookie': clearSessionCookie(request), 'Cache-Control': 'no-store' } });
}
