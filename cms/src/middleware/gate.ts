import { defineMiddleware } from 'astro:middleware';
import { env } from 'cloudflare:workers';
import { isSetupComplete, matchesBootstrapToken } from '../lib/bootstrap';

// Endpoint headless tidak menerima konteks preview atau sesi editor.
// Dengan demikian draft revision tidak dapat menimpa versi terbit.
export const onRequest = defineMiddleware(async (context, next) => {
  if (context.url.pathname.startsWith('/_emdash')) {
    const bindings = env as unknown as { CMS_DB: D1Database; CMS_BOOTSTRAP_TOKEN?: string };
    const initialized = await isSetupComplete(bindings.CMS_DB);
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
