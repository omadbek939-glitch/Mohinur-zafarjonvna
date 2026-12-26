import crypto from 'node:crypto';
import { put } from '@vercel/blob';
import { isAdmin, sameOrigin } from '../lib/auth.js';

const FORMATS = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp']
]);

export async function POST(request) {
  if (!sameOrigin(request)) return Response.json({ error: 'So‘rov manbasi tekshiruvdan o‘tmadi.' }, { status: 403 });
  if (!isAdmin(request)) return Response.json({ error: 'Avval admin paneliga kiring.' }, { status: 401 });
  if (!process.env.BLOB_READ_WRITE_TOKEN && !(process.env.VERCEL_OIDC_TOKEN && process.env.BLOB_STORE_ID)) {
    return Response.json({ error: 'Rasm yuklash uchun Vercel Blob omborini ulang.' }, { status: 503 });
  }
  let body;
  try { body = await request.json(); }
  catch { return Response.json({ error: 'Rasm ma’lumotini o‘qib bo‘lmadi.' }, { status: 400 }); }
  if (typeof body?.dataUrl !== 'string' || body.dataUrl.length > 3_600_000) {
    return Response.json({ error: 'Rasm 2.5 MB dan kichik bo‘lishi kerak.' }, { status: 413 });
  }
  const match = body.dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+=*)$/);
  if (!match) return Response.json({ error: 'JPG, PNG yoki WebP rasm tanlang.' }, { status: 415 });
  const contentType = match[1];
  const bytes = Buffer.from(match[2], 'base64');
  if (bytes.byteLength > 2_500_000) return Response.json({ error: 'Rasm 2.5 MB dan kichik bo‘lishi kerak.' }, { status: 413 });
  const extension = FORMATS.get(contentType);
  try {
    const blob = await put(`mohinur/images/${Date.now()}-${crypto.randomBytes(8).toString('hex')}.${extension}`, bytes, {
      access: 'public',
      addRandomSuffix: false,
      contentType,
      cacheControlMaxAge: 31_536_000
    });
    return Response.json({ url: blob.url }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ error: 'Rasm omborga yuklanmadi. Blob sozlamalarini tekshiring.' }, { status: 503 });
  }
}
