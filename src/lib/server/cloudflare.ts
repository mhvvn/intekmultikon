/**
 * Binding Cloudflare yang dipakai /api/kontak (lihat cloudflare.config.ts).
 * Tipe ditulis seperlunya di sini supaya tipe global Workers tidak bentrok dengan tipe DOM.
 */
import { env } from 'cloudflare:workers';

interface D1Result {
  success: boolean;
}
interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<D1Result>;
}
interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<D1Result[]>;
}

interface EmailAddress {
  name: string;
  email: string;
}
interface SendEmail {
  send(message: {
    from: string | EmailAddress;
    to: string | string[];
    replyTo?: string | EmailAddress;
    subject: string;
    text?: string;
    html?: string;
  }): Promise<{ messageId: string }>;
}

interface RateLimit {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

interface Bindings {
  DB?: D1Database;
  EMAIL?: SendEmail;
  KONTAK_LIMITER?: RateLimit;
}

/** Binding bisa kosong saat dev tanpa konfigurasi, jadi semuanya opsional. */
export const bindings = env as unknown as Bindings;
