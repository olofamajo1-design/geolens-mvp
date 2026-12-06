import { connection } from "next/server";
import { getStory, sql } from "../../lib/db";
import AccountForm from "./AccountForm";

export const metadata = { title: "Editor | GeoLens" };

// Editor page: where I add each side's account (Must 1).
// Assignment 8 adds sign-in so only the editor can open it.
export default async function EditorPage() {
  await connection(); // always read fresh data from the database
  const story = await getStory();
  const rows = story
    ? await sql`select distinct point from claims where story_id = ${story.id} and kind = 'account' order by point`
    : [];

  return (
    <main id="main" className="container screen" tabIndex={-1}>
      <div className="screen-col flow">
        <div className="flow--tight">
          <p className="eyebrow">Editor</p>
          <h1>Add a side's account</h1>
        </div>
        <p className="summary">
          {story ? story.title : "No story found"}. Each account appears on the Who says what page with its status.
        </p>
        <AccountForm points={rows.map((r) => r.point)} />
      </div>
    </main>
  );
}
