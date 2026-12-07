// Turns on Row Level Security (RLS) for GeoLens. Read every SQL line below before you run it.
//
// Run once, from the project folder:
//   node --env-file=.env.local scripts/setup-rls.mjs
//
// What it does:
//   1. Adds a created_by column (the editor's user id) to sources and claims.
//   2. Creates "geolens_app", a limited database role for the app. Unlike the owner role,
//      Row Level Security applies to it, and it cannot delete anything.
//   3. Turns on RLS with policies: anyone may READ the published story; only an editor
//      may ADD rows, stamped with their own id; an editor may CHANGE only rows they added.
//   4. Saves APP_DATABASE_URL (the app role's connection) into .env.local.
// The new password is random, goes straight into .env.local and is never printed.

import { neon } from "@neondatabase/serverless";
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Run this as: node --env-file=.env.local scripts/setup-rls.mjs");
  process.exit(1);
}

const owner = neon(process.env.DATABASE_URL);
const password = randomBytes(24).toString("hex"); // letters and digits only

// "who is asking" comes from the two settings the app sets inside each save (lib/db.js asEditor).
const isEditor = `current_setting('app.user_role', true) = 'editor'`;
const isMine = `created_by = current_setting('app.user_id', true)`;

const roleExists = (await owner`select 1 from pg_roles where rolname = 'geolens_app'`).length > 0;

const steps = [
  // 1. Who added each row
  ["Add created_by to sources", `alter table sources add column if not exists created_by text`],
  ["Add created_by to claims", `alter table claims add column if not exists created_by text`],

  // 2. A limited role for the app (no BYPASSRLS, so the policies apply to it)
  [roleExists ? "Reset the app role's password" : "Create the app role",
   `${roleExists ? "alter" : "create"} role geolens_app with login nobypassrls password '${password}'`],
  ["Let the app role use the tables", `grant usage on schema public to geolens_app`],
  ["Stories: read and update only", `grant select, update on stories to geolens_app`],
  ["Sources: read, add, update (no delete)", `grant select, insert, update on sources to geolens_app`],
  ["Claims: read, add, update (no delete)", `grant select, insert, update on claims to geolens_app`],

  // 3. Row Level Security
  ["Turn on RLS for stories", `alter table stories enable row level security`],
  ["Turn on RLS for sources", `alter table sources enable row level security`],
  ["Turn on RLS for claims", `alter table claims enable row level security`],

  ["stories: anyone can read", `drop policy if exists stories_read on stories`],
  ["", `create policy stories_read on stories for select using (true)`],
  ["stories: only an editor can update", `drop policy if exists stories_editor_update on stories`],
  ["", `create policy stories_editor_update on stories for update using (${isEditor}) with check (${isEditor})`],

  ["sources: anyone can read", `drop policy if exists sources_read on sources`],
  ["", `create policy sources_read on sources for select using (true)`],
  ["sources: an editor adds rows as themselves", `drop policy if exists sources_editor_insert on sources`],
  ["", `create policy sources_editor_insert on sources for insert with check (${isEditor} and ${isMine})`],
  ["sources: an editor changes only their own rows", `drop policy if exists sources_owner_update on sources`],
  ["", `create policy sources_owner_update on sources for update using (${isMine}) with check (${isMine})`],

  ["claims: anyone can read", `drop policy if exists claims_read on claims`],
  ["", `create policy claims_read on claims for select using (true)`],
  ["claims: an editor adds rows as themselves", `drop policy if exists claims_editor_insert on claims`],
  ["", `create policy claims_editor_insert on claims for insert with check (${isEditor} and ${isMine})`],
  ["claims: an editor changes only their own rows", `drop policy if exists claims_owner_update on claims`],
  ["", `create policy claims_owner_update on claims for update using (${isMine}) with check (${isMine})`],
];

for (const [label, statement] of steps) {
  await owner.query(statement);
  if (label) console.log("✓", label);
}

// 4. Save the app role's connection string into .env.local (replacing an old one if present).
const appUrl = new URL(process.env.DATABASE_URL);
appUrl.username = "geolens_app";
appUrl.password = password;

const lines = readFileSync(".env.local", "utf8").split(/\r?\n/).filter((line) => !line.startsWith("APP_DATABASE_URL="));
while (lines.length && lines[lines.length - 1] === "") lines.pop();
lines.push(`APP_DATABASE_URL=${appUrl.toString()}`, "");
writeFileSync(".env.local", lines.join("\n"));

console.log("✓ Saved APP_DATABASE_URL to .env.local (the password was not printed)");
console.log("Done. Restart npm run dev so the app picks it up.");
