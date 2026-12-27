/**
 * Menerima formulir kontak: menyimpannya ke D1 dan mengirim notifikasi email lewat
 * Cloudflare Email Sending. Dijalankan di Cloudflare Worker (bukan halaman statis).
 */
import type { APIRoute } from 'astro';
import { CONTACT_TO_EMAIL } from 'astro:env/server';
import { site } from '@/config/site';
import { contactSchema, MIN_FILL_MS, type ContactInput } from '@/lib/contact';
import { bindings } from '@/lib/server/cloudflare';
import { pesanEnabled, savePesan } from '@/lib/server/pesan';
import { TURNSTILE_FIELD, isTurnstileEnabled, verifyTurnstile } from '@/lib/server/turnstile';

export const prerender = false;

/** Batas kiriman per IP lewat binding rate limit Cloudflare (lihat cloudflare.config.ts). */
async function rateLimited(ip: string): Promise<boolean> {
  const limiter = bindings.KONTAK_LIMITER;
  if (!limiter) return false;
  try {
    const { success } = await limiter.limit({ key: `kontak:${ip}` });
    return !success;
  } catch (err) {
    // Jangan blokir pengunjung hanya karena pembatasnya bermasalah.
    console.error('[kontak] Rate limiter gagal:', err instanceof Error ? err.message : err);
    return false;
  }
}

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function emailBody(d: ContactInput) {
  const rows: [string, string][] = [
    ['Nama', d.nama],
    ['Perusahaan', d.perusahaan || '-'],
    ['Email', d.email],
    ['Telepon / WhatsApp', d.telepon],
    ['Layanan', d.layanan],
  ];
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nPesan:\n${d.pesan}\n\n— Dikirim dari formulir ${site.url}/kontak`;
  const html = `<table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px;color:#21346E">${rows
    .map(([k, v]) => `<tr><td><b>${k}</b></td><td>${escape(v)}</td></tr>`)
    .join(
      '',
    )}</table><p style="font-family:Arial,sans-serif;font-size:14px;color:#21346E;white-space:pre-wrap">${escape(d.pesan)}</p><p style="font-family:Arial,sans-serif;font-size:12px;color:#666">Dikirim dari formulir ${site.url}/kontak</p>`;
  return { text, html };
}

/** Dibaca per permintaan: nilai secret baru tersedia setelah adaptor menyiapkan env. */
function getRecipients(): string[] {
  return (CONTACT_TO_EMAIL ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Notifikasi ke tim. Penerima harus alamat tujuan yang sudah diverifikasi di Email Routing. */
async function sendEmail(d: ContactInput, recipients: string[], text: string, html: string): Promise<boolean> {
  try {
    await bindings.EMAIL!.send({
      from: { name: `Website ${site.name}`, email: site.contact.formSender },
      to: recipients,
      replyTo: { name: d.nama, email: d.email },
      subject: `Konsultasi baru: ${d.layanan} — ${d.nama}`,
      text,
      html,
    });
    return true;
  } catch (err) {
    console.error('[kontak] Gagal mengirim email:', err instanceof Error ? err.message : err);
    return false;
  }
}

export const POST: APIRoute = async ({ request, clientAddress, redirect }) => {
  const wantsJson = request.headers.get('accept')?.includes('application/json') ?? false;
  const reply = (status: number, body: { ok: boolean; message: string; errors?: Record<string, string> }) =>
    wantsJson
      ? Response.json(body, { status })
      : redirect(`/kontak?status=${body.ok ? 'terkirim' : 'gagal'}#formulir`, 303);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply(400, { ok: false, message: 'Format permintaan tidak valid.' });
  }

  // Jebakan bot: kolom tersembunyi harus kosong, dan (bila JavaScript aktif dan mengisi
  // stempel waktu) formulir tidak boleh dikirim terlalu cepat setelah dibuka.
  const startedAt = Number(form.get('dimulai'));
  const honeypot = String(form.get('situs') ?? '');
  if (honeypot || (startedAt > 0 && Date.now() - startedAt < MIN_FILL_MS)) {
    // Jawab seolah berhasil supaya bot tidak belajar.
    return reply(200, { ok: true, message: 'Pesan terkirim.' });
  }

  if (await rateLimited(clientAddress ?? 'unknown')) {
    return reply(429, { ok: false, message: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' });
  }

  if (isTurnstileEnabled()) {
    const check = await verifyTurnstile(String(form.get(TURNSTILE_FIELD) ?? ''), clientAddress);
    if (check === 'gagal') {
      return reply(403, {
        ok: false,
        message: 'Verifikasi keamanan gagal atau kedaluwarsa. Silakan coba kirim lagi.',
        errors: { turnstile: 'Selesaikan verifikasi keamanan di atas tombol Kirim.' },
      });
    }
    if (check === 'tidak-tersedia') {
      return reply(503, {
        ok: false,
        message: 'Verifikasi keamanan sedang bermasalah. Silakan coba lagi atau hubungi kami lewat WhatsApp.',
      });
    }
  }

  const parsed = contactSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      errors[key] ??= issue.message;
    }
    return reply(422, { ok: false, message: 'Periksa kembali isian yang ditandai.', errors });
  }

  const data = parsed.data;
  const { text, html } = emailBody(data);

  const recipients = getRecipients();
  const emailEnabled = Boolean(bindings.EMAIL && recipients.length);
  if (!emailEnabled) {
    console.warn(`[kontak] Email dilewati: ${bindings.EMAIL ? 'CONTACT_TO_EMAIL kosong' : 'binding EMAIL tidak ada'}.`);
  }

  if (!emailEnabled && !pesanEnabled) {
    if (import.meta.env.DEV) {
      console.info('[kontak] D1 dan email belum diatur. Isi formulir:\n' + text);
      return reply(200, { ok: true, message: 'Mode pengembangan: pesan dicetak di terminal, tidak dikirim.' });
    }
    console.error('[kontak] Belum ada jalur pengiriman: periksa binding DB/EMAIL dan CONTACT_TO_EMAIL.');
    return reply(503, {
      ok: false,
      message: 'Formulir sedang tidak dapat mengirim pesan. Silakan hubungi kami lewat WhatsApp.',
    });
  }

  // Simpan ke D1 dan kirim email bersamaan. Cukup salah satu berhasil: pesan tidak hilang.
  const [stored, emailed] = await Promise.all([
    pesanEnabled
      ? savePesan(data).then(
          () => true,
          (err: unknown) => {
            console.error('[kontak] Gagal menyimpan ke D1:', err instanceof Error ? err.message : err);
            return false;
          },
        )
      : false,
    emailEnabled ? sendEmail(data, recipients, text, html) : false,
  ]);

  console.info(
    `[kontak] Hasil: D1 ${stored ? 'tersimpan' : 'gagal/nonaktif'}, email ${emailed ? 'terkirim' : 'gagal/nonaktif'}.`,
  );

  if (!stored && !emailed) {
    return reply(502, {
      ok: false,
      message: 'Pesan gagal dikirim. Silakan coba lagi atau hubungi kami lewat WhatsApp.',
    });
  }

  return reply(200, {
    ok: true,
    message: 'Terima kasih, pesan Anda sudah kami terima. Tim kami akan membalas dalam satu hari kerja.',
  });
};
