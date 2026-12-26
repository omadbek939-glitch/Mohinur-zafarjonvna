import { isAdmin } from '../lib/auth.js';

export function GET(request) {
  return Response.json({ authenticated: isAdmin(request) }, { headers: { 'Cache-Control': 'no-store' } });
}
