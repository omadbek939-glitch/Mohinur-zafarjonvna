import { checkLoginRateLimit, createSessionCookie, safeEqual, sameOrigin } from '../lib/auth.js';

export async function POST(request) {
  if (!sameOrigin(request)) return Response.json({ error: 'So‘rov manbasi tekshiruvdan o‘tmadi.' }, { status: 403 });
  if (checkLoginRateLimit(request)) return Response.json({ error: 'Urinishlar ko‘paydi. 15 daqiqadan keyin qayta urinib ko‘ring.' }, { status: 429 });
  if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD || !process.env.SESSION_SECRET) {
    return Response.json({ error: 'Admin login ma’lumotlari Vercel sozlamalarida kiritilmagan.' }, { status: 503 });
  }
  let body;
  try { body = await request.json(); }
  catch { return Response.json({ error: 'Kirish ma’lumotlari noto‘g‘ri.' }, { status: 400 }); }
  if (!safeEqual(body?.username, process.env.ADMIN_USERNAME) || !safeEqual(body?.password, process.env.ADMIN_PASSWORD)) {
    return Response.json({ error: 'Login yoki parol noto‘g‘ri.' }, { status: 401 });
  }
  return Response.json({ authenticated: true }, { headers: { 'Set-Cookie': createSessionCookie(request), 'Cache-Control': 'no-store' } });
}
