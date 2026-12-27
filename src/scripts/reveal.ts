/**
 * Animasi muncul saat digulir, memakai Motion (inView 0,5 KB + animate versi mini berbasis WAAPI).
 *
 * - `data-reveal`: elemen itu sendiri muncul (memudar dan naik sedikit).
 * - `data-reveal-stagger`: anak-anak langsungnya muncul berurutan. Jeda antar-anak bisa diatur
 *   lewat nilainya dalam detik, mis. `data-reveal-stagger="0.25"` (bawaan 0,15).
 *
 * Elemen hanya disembunyikan bila skrip di <head> BaseLayout memasang kelas `reveal` pada <html>,
 * yaitu bila pengunjung tidak memilih gerak dikurangi. Bila skrip ini terlambat lebih dari 3 detik,
 * kelas itu dilepas lagi sehingga konten tetap terlihat tanpa animasi.
 */
import { inView } from 'motion';
import { animate } from 'motion/mini';

const root = document.documentElement;

if (root.classList.contains('reveal')) {
  root.dataset.revealReady = '';

  // Kurva `ease` standar: mulai pelan, bergerak merata, berhenti halus. Kurva ease-out yang tajam
  // (mis. 0.22, 1, 0.36, 1) membuat elemen tampil 40% dalam 10% waktu pertama, sehingga terasa
  // meloncat dan patah-patah saat beberapa elemen muncul bergantian.
  const show = (elements: Element[], step = 0.15) =>
    elements.forEach((el, i) =>
      animate(
        el,
        { opacity: [0, 1], transform: ['translateY(32px)', 'none'] },
        { duration: 1.1, delay: i * step, ease: [0.25, 0.1, 0.25, 1] },
      ),
    );

  // Terpicu setelah elemen melewati 15% bagian bawah layar dan seperlimanya sudah terlihat,
  // supaya animasinya berlangsung saat pengunjung memang sedang melihat bagian itu.
  // Callback tanpa nilai kembali = sekali saja.
  const options = { margin: '0px 0px -15% 0px', amount: 0.2 } as const;
  inView('[data-reveal]', (el) => show([el]), options);
  inView(
    '[data-reveal-stagger]',
    (el) => show([...el.children], Number((el as HTMLElement).dataset.revealStagger) || undefined),
    options,
  );
}
