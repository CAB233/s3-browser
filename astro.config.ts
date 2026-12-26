import { createRequire } from 'node:module';
import { defineConfig, envField } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import { cacheCloudflare } from '@astrojs/cloudflare/cache';

// Preload lightningcss before @cloudflare/config calls node:module.registerHooks,
// whose load hook in Deno 2 breaks subsequent CJS .node native addon requires.
try {
  const requireFromRoot = createRequire(import.meta.url);
  const vitePkg = createRequire(
    requireFromRoot.resolve('astro/package.json'),
  ).resolve('vite/package.json');
  createRequire(vitePkg)('lightningcss');
} catch {
  // Ignore if Vite no longer bundles lightningcss.
}

export default defineConfig({
  output: 'server',
  markdown: {
    syntaxHighlight: false,
  },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'self'",
      ],
    },
  },
  session: false,
  adapter: cloudflare(),
  cache: {
    provider: cacheCloudflare(),
  },
  vite: {
    build: {
      minify: true,
    },
  },
  env: {
    schema: {
      BUCKET_ENDPOINT: envField.string({ context: 'server', access: 'secret' }),
      BUCKET_REGION: envField.string({ context: 'server', access: 'secret' }),
      BUCKET_ACCESS_KEY_ID: envField.string({
        context: 'server',
        access: 'secret',
      }),
      BUCKET_SECRET_ACCESS_KEY: envField.string({
        context: 'server',
        access: 'secret',
      }),
      BUCKET_DOWNLOAD_URL: envField.string({
        context: 'server',
        access: 'secret',
      }),
      CACHE_BYPASS_PREFIXES: envField.string({
        context: 'server',
        access: 'secret',
        default: '',
      }),
      DISABLE_SE_INDEX: envField.boolean({
        context: 'server',
        access: 'public',
        default: true,
      }),
    },
  },
});
