/** What Cloudflare gives the Worker, as set up in wrangler.jsonc. */
export interface Env {
  /** Which site this is. Dev and production each have their own database. */
  SITE: 'dev' | 'production';
  DB: D1Database;
}
