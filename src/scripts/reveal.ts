/**
 * Animasi muncul saat digulir, memakai Motion (inView 0,5 KB + animate versi mini berbasis WAAPI).
 *
 * - `data-reveal`: elemen itu sendiri muncul (memudar dan naik sedikit).
 * - `data-reveal-stagger`: anak-anak langsungnya muncul berurutan. Jeda antar-anak bisa diatur
 *   lewat nilainya dalam detik, mis. `data-reveal-stagger="0.25"` (bawaan 0,15).
 *
 * Setiap elemen dipantau sendiri-sendiri, jadi daftar yang sangat panjang (mis. 19 kartu proyek di
 * ponsel) tetap muncul bertahap saat digulir. Anak yang masuk layar bersamaan diberi jeda berurutan.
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
  // Bila kelas `reveal` sudah dilepas (mis. setelah filter proyek dipakai), semua konten sudah
  // terlihat; jangan animasikan ulang elemen yang baru masuk layar.
  const show = (el: Element, delay = 0) =>
    root.classList.contains('reveal') &&
    animate(
      el,
      { opacity: [0, 1], transform: ['translateY(32px)', 'none'] },
      { duration: 1.1, delay, ease: [0.25, 0.1, 0.25, 1] },
    );

  // Anak dari kelompok yang sama yang masuk layar dalam selang 150 ms dianggap satu gelombang
  // dan diberi jeda berurutan (paling banyak 5 langkah, supaya kartu terakhir tidak menunggu lama).
  const waves = new WeakMap<Element, { time: number; count: number }>();
  const staggerDelay = (group: HTMLElement) => {
    const step = Number(group.dataset.revealStagger) || 0.15;
    const now = performance.now();
    const wave = waves.get(group);
    if (!wave || now - wave.time > 150) {
      waves.set(group, { time: now, count: 1 });
      return 0;
    }
    wave.time = now;
    return Math.min(wave.count++, 5) * step;
  };

  // Terpicu saat tepi atas elemen melewati 15% bagian bawah layar, supaya animasinya berlangsung
  // saat pengunjung memang sedang melihat bagian itu. Callback tanpa nilai kembali = sekali saja.
  const options = { margin: '0px 0px -15% 0px' } as const;
  inView(
    '[data-reveal]',
    (el) => {
      show(el);
    },
    options,
  );
  inView(
    '[data-reveal-stagger] > *',
    (el) => {
      const group = el.parentElement;
      show(el, group ? staggerDelay(group) : 0);
    },
    options,
  );
}
