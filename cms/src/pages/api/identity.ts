import type { APIRoute } from 'astro';

// Soft auth EmDash memvalidasi sesi Astro/KV lalu memuat pengguna dari D1.
// Identitas tidak pernah diambil langsung dari Cookie atau header klien.
export const GET: APIRoute = ({ locals }) => {
  const headers = { 'Cache-Control': 'private, no-store', 'Vary': 'Cookie', 'X-Content-Type-Options': 'nosniff' };
  if (!locals.user || locals.user.disabled) {
    return Response.json({ error: 'UNAUTHENTICATED' }, { status: 401, headers });
  }
  return Response.json({ id: locals.user.id }, { headers });
};
