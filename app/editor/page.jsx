import { connection } from "next/server";
import { getStory, sql } from "../../lib/db";
import StatusBadge from "../components/StatusBadge";
import AccountForm from "./AccountForm";
import SourceForm from "./SourceForm";
import StatusForm from "./StatusForm";

export const metadata = { title: "Editor | GeoLens" };

// Editor page: add each side's account (Must 1), change a claim's status (Must 2) and add sources (Must 3).
// Assignment 8 adds sign-in so only the editor can open it.
export default async function EditorPage() {
  await connection(); // always read fresh data from the database
  const story = await getStory();
  const accounts = story
    ? await sql`
        select id, point, side, body, status from claims
        where story_id = ${story.id} and kind = 'account'
        order by created_at`
    : [];
  const points = [...new Set(accounts.map((a) => a.point))].sort();
  const [{ next }] = story
    ? await sql`select coalesce(max(number), 0) + 1 as next from sources where story_id = ${story.id}`
    : [{ next: 1 }];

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
        <AccountForm points={points} />

        <section className="flow--mid" aria-labelledby="source-heading">
          <h2 id="source-heading">Add a source</h2>
          <SourceForm nextNumber={next} />
        </section>

        <section className="flow--mid" aria-labelledby="status-heading">
          <h2 id="status-heading">Change a status</h2>
          {accounts.length === 0 && <p>No accounts yet. Add one above.</p>}
          <ul className="status-list" role="list">
            {accounts.map((a) => (
              <li className="account-card" key={a.id}>
                <div className="account-head">
                  <h3>{a.side} says</h3>
                  <StatusBadge status={a.status} />
                </div>
                <p className="account-who">{a.point}</p>
                <p>{a.body}</p>
                <StatusForm id={a.id} status={a.status} label={`${a.side}'s account`} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
