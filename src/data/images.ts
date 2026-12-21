import type { ImageMetadata } from 'astro';
import type { PhotoKey } from '@/lib/types';
import tower from '@/assets/img/tower.jpg';
import towerTall from '@/assets/img/tower-tall.jpg';
import solar from '@/assets/img/solar.jpg';
import switchgear from '@/assets/img/switchgear.jpg';
import substation from '@/assets/img/substation.jpg';
import transformer from '@/assets/img/transformer.jpg';

/** Foto lokal (lisensi CC0 / domain publik, lihat docs/SUMBER-FOTO.md). */
export const photos: Record<PhotoKey, ImageMetadata> = {
  tower,
  towerTall,
  solar,
  switchgear,
  substation,
  transformer,
};
