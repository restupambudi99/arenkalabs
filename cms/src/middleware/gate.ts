import { defineMiddleware } from 'astro:middleware';
import { env } from 'cloudflare:workers';
import { matchesBootstrapToken } from '../lib/bootstrap';

// Endpoint headless tidak menerima konteks preview atau sesi editor.
// Dengan demikian draft revision tidak dapat menimpa versi terbit.
export const onRequest = defineMiddleware(async (context, next) => {
  if (context.url.pathname.startsWith('/_emdash')) {
    const bindings = env as unknown as { CMS_DB: D1Database; CMS_BOOTSTRAP_TOKEN?: string };
    let initialized = false;
    try {
      const row = await bindings.CMS_DB.prepare(
        "SELECT value FROM options WHERE name = 'emdash:setup_complete' AND EXISTS (SELECT 1 FROM users WHERE disabled = 0)"
      ).first<{ value: string }>();
      initialized = !!row && [true, 'true'].includes(JSON.parse(row.value));
    } catch { /* Database baru: bootstrap tetap terkunci. */ }
    if (!initialized && !await matchesBootstrapToken(
      context.cookies.get('__Host-cms-bootstrap')?.value, bindings.CMS_BOOTSTRAP_TOKEN,
    )) {
      return new Response('Bootstrap CMS terkunci. Buka /cms/bootstrap dengan kunci operator.', {
        status: 503, headers: { 'Cache-Control': 'no-store' },
      });
    }
  }
  if (context.url.pathname === '/api/editorial') {
    const cleanUrl = new URL(context.request.url);
    cleanUrl.search = '';
    const headers = new Headers(context.request.headers);
    headers.delete('cookie');
    headers.delete('authorization');
    headers.delete('x-emdash-preview');
    return next(new Request(cleanUrl, { method: context.request.method, headers }));
  }
  return next();
});
