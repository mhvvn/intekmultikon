import { createClient, type SanityClient } from '@sanity/client';
import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url';
import { PUBLIC_SANITY_DATASET, PUBLIC_SANITY_PROJECT_ID } from 'astro:env/client';

export const sanityEnabled = Boolean(PUBLIC_SANITY_PROJECT_ID);

/** Klien Sanity, atau null bila PUBLIC_SANITY_PROJECT_ID belum diisi. */
export const sanity: SanityClient | null = sanityEnabled
  ? createClient({
      projectId: PUBLIC_SANITY_PROJECT_ID!,
      dataset: PUBLIC_SANITY_DATASET,
      apiVersion: '2025-01-01',
      // Situs dibangun statis, jadi ambil data terbaru, bukan cache CDN.
      useCdn: false,
      perspective: 'published',
    })
  : null;

const builder = sanity ? createImageUrlBuilder(sanity) : null;

export interface SanityImage {
  asset?: { _ref: string };
  alt?: string;
  hotspot?: { x: number; y: number };
}

/** URL gambar Sanity dengan format otomatis (WebP/AVIF) dan lebar tertentu. */
export function sanityImageUrl(image: SanityImageSource, width = 1600): string | undefined {
  if (!builder) return undefined;
  return builder.image(image).width(width).fit('max').auto('format').url();
}
