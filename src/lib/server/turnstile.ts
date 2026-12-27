/**
 * Verifikasi Cloudflare Turnstile di server. Hanya dipakai oleh /api/kontak.
 * Aktif bila PUBLIC_TURNSTILE_SITE_KEY (untuk widget) dan TURNSTILE_SECRET_KEY sama-sama diisi.
 */
import { PUBLIC_TURNSTILE_SITE_KEY } from 'astro:env/client';
import { TURNSTILE_SECRET_KEY } from 'astro:env/server';

/** Nama kolom yang otomatis ditambahkan widget Turnstile ke formulir. */
export const TURNSTILE_FIELD = 'cf-turnstile-response';

/**
 * Dibaca per permintaan, bukan sekali saat modul dimuat: secret dari astro:env baru terisi
 * setelah adapter Cloudflare menerima permintaan pertama (sama seperti CONTACT_TO_EMAIL).
 */
export function isTurnstileEnabled(): boolean {
  return Boolean(PUBLIC_TURNSTILE_SITE_KEY && TURNSTILE_SECRET_KEY);
}

/**
 * "lolos": token sah. "gagal": token kosong, kedaluwarsa, atau palsu.
 * "tidak-tersedia": Cloudflare tidak bisa dihubungi.
 */
export async function verifyTurnstile(token: string, ip?: string): Promise<'lolos' | 'gagal' | 'tidak-tersedia'> {
  if (!token) return 'gagal';
  const body = new URLSearchParams({ secret: TURNSTILE_SECRET_KEY!, response: token });
  if (ip) body.set('remoteip', ip);
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return 'tidak-tersedia';
    const data = (await res.json()) as { success?: boolean; 'error-codes'?: string[] };
    if (data.success) return 'lolos';
    console.warn('[kontak] Turnstile menolak token:', data['error-codes']?.join(', '));
    return 'gagal';
  } catch (err) {
    console.error('[kontak] Turnstile tidak bisa dihubungi:', err instanceof Error ? err.message : err);
    return 'tidak-tersedia';
  }
}
