/** What Cloudflare gives the Worker, as set up in wrangler.jsonc. */
export interface Env {
  /** Which site this is. Dev and production each have their own database. */
  SITE: 'dev' | 'production';
  DB: D1Database;
  /** The built site's own files. */
  ASSETS: Fetcher;
  /** The site's GitHub OAuth app. Without both of these, signing in is switched off. */
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  /** Slows down one address that keeps sending feedback. */
  FEEDBACK_LIMIT: RateLimit;
  /** Where our Jira's API answers. */
  JIRA_API: string;
  /** Lets the Worker create tickets. Without it, feedback waits in the database. */
  JIRA_API_TOKEN?: string;
}
