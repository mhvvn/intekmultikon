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
  crop?: { top: number; bottom: number; left: number; right: number };
}

/** URL gambar Sanity dengan format otomatis (WebP/AVIF) dan lebar tertentu. */
export function sanityImageUrl(image: SanityImageSource, width = 1600): string | undefined {
  if (!builder) return undefined;
  return builder.image(image).width(width).fit('max').quality(80).auto('format').url();
}

/** Ukuran gambar setelah crop, dibaca dari ID aset, mis. "image-abc123-2000x1500-jpg". */
export function sanityImageSize(image: SanityImage): { width: number; height: number } | undefined {
  const m = image.asset?._ref.match(/-(\d+)x(\d+)-[a-z0-9]+$/);
  if (!m) return undefined;
  const c = image.crop;
  const width = Math.round(Number(m[1]) * (1 - (c?.left ?? 0) - (c?.right ?? 0)));
  const height = Math.round(Number(m[2]) * (1 - (c?.top ?? 0) - (c?.bottom ?? 0)));
  return width > 0 && height > 0 ? { width, height } : undefined;
}

/**
 * Atribut <img> responsif untuk gambar Sanity: srcset beberapa lebar (tidak melebihi
 * ukuran asli) serta width/height supaya browser menyiapkan ruang sebelum gambar dimuat.
 */
export function sanityImageAttrs(
  image: SanityImage,
  widths: number[],
): { src: string; srcset: string; width?: number; height?: number } | undefined {
  const size = sanityImageSize(image);
  const sorted = [...widths].sort((a, b) => a - b);
  // Lebar yang melebihi gambar asli dibuang, lalu lebar asli ditambahkan sebagai ukuran terbesar
  // (tanpa itu gambar 1920px hanya tersedia sampai 1600px dan tampak buram di layar HiDPI).
  const list = size ? [...new Set([...sorted.filter((w) => w < size.width), size.width])] : sorted;
  if (!list.length) list.push(1200);
  const urls = list.flatMap((w) => {
    const url = sanityImageUrl(image, w);
    return url ? [{ w, url }] : [];
  });
  const largest = urls.at(-1);
  if (!largest) return undefined;
  return {
    src: largest.url,
    srcset: urls.map(({ w, url }) => `${url} ${w}w`).join(', '),
    width: size?.width,
    height: size?.height,
  };
}
