import type { APIRoute } from 'astro';
import { readEditorial } from '../../lib/published';

export const GET: APIRoute = async () => {
  try {
    return Response.json(await readEditorial(), {
      headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
    });
  } catch (error) {
    console.error('Pembacaan editorial gagal', error);
    return Response.json({ error: 'Konten editorial belum tersedia.' }, {
      status: 503, headers: { 'Cache-Control': 'no-store' },
    });
  }
};
