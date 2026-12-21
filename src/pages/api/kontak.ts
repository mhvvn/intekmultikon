/**
 * Menerima formulir kontak dan meneruskannya ke email perusahaan lewat Resend.
 * Dijalankan sebagai fungsi serverless di Vercel (bukan halaman statis).
 */
import type { APIRoute } from 'astro';
import { CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL, RESEND_API_KEY } from 'astro:env/server';
import { Resend } from 'resend';
import { site } from '@/config/site';
import { contactSchema, MIN_FILL_MS, type ContactInput } from '@/lib/contact';

export const prerender = false;

// Batas sederhana per alamat IP, per instance fungsi (bukan pengganti WAF).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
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

  if (rateLimited(clientAddress ?? 'unknown')) {
    return reply(429, { ok: false, message: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' });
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

  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    if (import.meta.env.DEV) {
      console.info('[kontak] Resend belum diatur. Isi formulir:\n' + text);
      return reply(200, { ok: true, message: 'Mode pengembangan: pesan dicetak di terminal, tidak dikirim.' });
    }
    console.error('[kontak] RESEND_API_KEY, CONTACT_TO_EMAIL, atau CONTACT_FROM_EMAIL belum diisi.');
    return reply(503, {
      ok: false,
      message: 'Formulir sedang tidak dapat mengirim pesan. Silakan hubungi kami lewat WhatsApp.',
    });
  }

  const resend = new Resend(RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: CONTACT_FROM_EMAIL,
    to: CONTACT_TO_EMAIL.split(',').map((s) => s.trim()),
    replyTo: data.email,
    subject: `Konsultasi baru: ${data.layanan} — ${data.nama}`,
    text,
    html,
  });

  if (error) {
    console.error('[kontak] Gagal mengirim lewat Resend:', error.name, error.message);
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
