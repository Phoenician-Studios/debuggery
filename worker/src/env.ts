/** What Cloudflare gives the Worker, as set up in wrangler.jsonc. */
export interface Env {
  /** Which site this is. Dev and production each have their own database. */
  SITE: 'dev' | 'production';
  DB: D1Database;
  /** The built site's own files. */
  ASSETS: Fetcher;
  /** The site's GitHub OAuth app. Without both of these, signing in with GitHub is switched off. */
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  /** The site's Google OAuth client, which works the same way. */
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  /** Who can open admin, such as `github:1234, google:5678`. Without it, nobody can. */
  ADMINS?: string;
  /** Sends email, on Cloudflare's free plan only to addresses that have been confirmed there. */
  EMAIL: SendEmail;
  /** Who hears about new messages. Without it, nobody does. */
  NOTICE_ADDRESS?: string;
  /** Slows down one address that keeps sending feedback. */
  FEEDBACK_LIMIT: RateLimit;
  /** Slows down one address that keeps counting plays. */
  PLAYS_LIMIT: RateLimit;
  /** Slows down one address that keeps reporting crashes. */
  CRASHES_LIMIT: RateLimit;
  /** Slows down one address that keeps sending support tickets. */
  SUPPORT_LIMIT: RateLimit;
}
