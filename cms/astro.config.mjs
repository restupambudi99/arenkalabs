import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import emdash from 'emdash/astro';
import { d1, r2 } from '@emdash-cms/cloudflare';

export default defineConfig({
  site: 'https://labs.arenka.biz.id',
  base: '/',
  output: 'server',
  adapter: cloudflare({ imageService: 'passthrough' }),
  integrations: [
    react(),
    emdash({
      database: d1({ binding: 'CMS_DB' }),
      storage: r2({ binding: 'CMS_MEDIA' }),
      images: false,
      fonts: false,
      imagePlaceholders: false,
      middleware: { outer: new URL('./src/middleware/gate.ts', import.meta.url) },
    }),
  ],
});
