// Database connection (server only). Secrets live in .env.local, never in code
// and never in a NEXT_PUBLIC_ variable, so they are not sent to the browser.
//
// APP_DATABASE_URL signs in as the limited "geolens_app" role, which Row Level Security
// applies to (see scripts/setup-rls.mjs). DATABASE_URL (the owner) is only a fallback.
import { neon } from "@neondatabase/serverless";

const url = process.env.APP_DATABASE_URL ?? process.env.DATABASE_URL;
if (!url) {
  throw new Error("APP_DATABASE_URL or DATABASE_URL is missing. Add it to .env.local and restart npm run dev.");
}

export const sql = neon(url);

// The one Phase 0 story.
export const STORY_SLUG = "russia-ukraine-war";

export async function getStory() {
  const rows = await sql`
    select id, slug, title, summary, background, reviewed_at::date::text as reviewed_on
    from stories where slug = ${STORY_SLUG}`;
  return rows[0] ?? null;
}

// Runs writes as the signed-in editor, in one transaction. The two settings tell the
// database who is asking, and the Row Level Security policies check them on every row.
export async function asEditor(editor, buildQueries) {
  const results = await sql.transaction((tx) => [
    tx`select set_config('app.user_id', ${editor.id}, true)`,
    tx`select set_config('app.user_role', 'editor', true)`,
    ...buildQueries(tx),
  ]);
  return results.slice(2);
}
