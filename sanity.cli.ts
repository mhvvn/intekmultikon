/** Konfigurasi untuk perintah `npx sanity ...` (impor data, CORS, dll.). */
import { defineCliConfig } from 'sanity/cli';
import { loadEnv } from 'vite';

const env = loadEnv('production', process.cwd(), '');

export default defineCliConfig({
  api: {
    projectId: env.PUBLIC_SANITY_PROJECT_ID,
    dataset: env.PUBLIC_SANITY_DATASET || 'production',
  },
});
