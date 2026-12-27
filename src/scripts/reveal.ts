/**
 * Animasi muncul saat digulir, memakai Motion (inView 0,5 KB + animate versi mini berbasis WAAPI).
 *
 * - `data-reveal`: elemen itu sendiri muncul (memudar dan naik sedikit).
 * - `data-reveal-stagger`: anak-anak langsungnya muncul berurutan.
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

  const show = (elements: Element[]) =>
    elements.forEach((el, i) =>
      animate(
        el,
        { opacity: [0, 1], transform: ['translateY(24px)', 'none'] },
        { duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
      ),
    );

  // Muncul setelah elemen masuk 60px dari bawah layar. Callback tanpa nilai kembali = sekali saja.
  const options = { margin: '0px 0px -60px 0px' } as const;
  inView('[data-reveal]', (el) => show([el]), options);
  inView('[data-reveal-stagger]', (el) => show([...el.children]), options);
}
