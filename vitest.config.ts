import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Konfigurasi tes yang berdiri sendiri (tanpa plugin Astro/Cloudflare): cukup untuk modul
// di src/lib yang tidak bergantung pada runtime Worker. Modul virtual Astro diganti stub.
export default defineConfig({
  resolve: {
    alias: [
      { find: /^@\//, replacement: fileURLToPath(new URL('./src/', import.meta.url)) },
      {
        find: 'astro:env/client',
        replacement: fileURLToPath(new URL('./tests/stubs/astro-env-client.ts', import.meta.url)),
      },
    ],
  },
  define: {
    'import.meta.env.SITE': JSON.stringify('https://intekmultikon.com'),
  },
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
