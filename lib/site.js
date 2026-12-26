import { createRequire } from 'node:module';
import { get, put } from '@vercel/blob';

const require = createRequire(import.meta.url);
export const DEFAULT_SITE = require('../default-site.json');
export const SITE_BLOB_PATH = 'mohinur/site-content.json';

export async function readSite() {
  const blob = await get(SITE_BLOB_PATH, { access: 'public' });
  if (!blob) return structuredClone(DEFAULT_SITE);
  return await new Response(blob.stream).json();
}

export async function writeSite(site) {
  await put(SITE_BLOB_PATH, JSON.stringify(site), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json; charset=utf-8',
    cacheControlMaxAge: 60
  });
}
