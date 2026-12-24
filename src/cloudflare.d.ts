// Modul bawaan runtime Cloudflare Workers. Tipe binding-nya ditulis di src/lib/server/cloudflare.ts.
declare module 'cloudflare:workers' {
  export const env: Record<string, unknown>;
}
