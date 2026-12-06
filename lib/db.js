// Database connection (server only). DATABASE_URL lives in .env.local, never in code
// and never in a NEXT_PUBLIC_ variable, so it is not sent to the browser.
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing. Add it to .env.local and restart npm run dev.");
}

export const sql = neon(process.env.DATABASE_URL);

// The one Phase 0 story.
export const STORY_SLUG = "russia-ukraine-war";

export async function getStory() {
  const rows = await sql`select id, slug, title, summary, background, reviewed_at::date::text as reviewed_on from stories where slug = ${STORY_SLUG}`;
  return rows[0] ?? null;
}
