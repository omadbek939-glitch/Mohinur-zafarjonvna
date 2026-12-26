import { isAdmin, sameOrigin } from '../lib/auth.js';
import { readSite, writeSite } from '../lib/site.js';
import { validateSite } from '../lib/validate.js';

function storageReady() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || (process.env.VERCEL_OIDC_TOKEN && process.env.BLOB_STORE_ID));
}

export async function GET() {
  if (!storageReady()) return Response.json({ error: 'Vercel Blob ombori ulanmagan.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  try {
    return Response.json({ site: await readSite() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ error: 'Sayt ma’lumotini saqlash omboridan o‘qib bo‘lmadi.' }, { status: 503 });
  }
}

export async function PUT(request) {
  if (!sameOrigin(request)) return Response.json({ error: 'So‘rov manbasi tekshiruvdan o‘tmadi.' }, { status: 403 });
  if (!isAdmin(request)) return Response.json({ error: 'Avval admin paneliga kiring.' }, { status: 401 });
  if (!storageReady()) return Response.json({ error: 'Vercel Blob ombori ulanmagan.' }, { status: 503 });
  let data;
  try { data = await request.json(); }
  catch { return Response.json({ error: 'Sozlamalar JSON formatida emas.' }, { status: 400 }); }
  let site;
  try { site = validateSite(data); }
  catch (error) { return Response.json({ error: error.message || 'Sozlamalarni tekshiring.' }, { status: 400 }); }
  try {
    await writeSite(site);
    return Response.json({ site }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ error: 'Sayt sozlamalarini saqlab bo‘lmadi. Blob omborini tekshiring.' }, { status: 503 });
  }
}
