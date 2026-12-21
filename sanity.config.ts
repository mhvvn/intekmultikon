/**
 * Konfigurasi Sanity Studio (panel admin) yang dipasang di /admin.
 * projectId & dataset diambil dari .env (PUBLIC_SANITY_PROJECT_ID, PUBLIC_SANITY_DATASET).
 */
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './src/sanity/schemaTypes';

const env = import.meta.env;

export default defineConfig({
  name: 'intekmultikon',
  title: 'Intekmultikon — Admin',
  projectId: env.PUBLIC_SANITY_PROJECT_ID ?? env.SANITY_STUDIO_PROJECT_ID ?? '',
  dataset: env.PUBLIC_SANITY_DATASET ?? env.SANITY_STUDIO_DATASET ?? 'production',
  plugins: [
    structureTool({
      title: 'Konten',
      structure: (S) =>
        S.list()
          .title('Konten')
          .items([
            S.documentTypeListItem('article').title('Artikel'),
            S.documentTypeListItem('project').title('Proyek'),
            S.documentTypeListItem('service').title('Layanan'),
            S.divider(),
            S.documentTypeListItem('author').title('Penulis'),
          ]),
    }),
  ],
  schema: { types: schemaTypes },
});
