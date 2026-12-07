import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getEditor } from "../../lib/auth/server";
import { signOut } from "../auth/actions";
import { getStory, sql } from "../../lib/db";
import StatusBadge from "../components/StatusBadge";
import AccountForm from "./AccountForm";
import ClaimForm from "./ClaimForm";
import SourceForm from "./SourceForm";
import StatusForm from "./StatusForm";
import StoryForm from "./StoryForm";

export const metadata = { title: "Editor | GeoLens" };

const kindLabels = {
  brief: "Quick Brief",
  timeline: "Timeline",
  account: "Account",
  agree: "Where they agree",
  disagree: "Where they disagree",
};

// Editor page: everything the editor writes. Must 1 = accounts, Must 2 = statuses, Must 3 = sources.
// Only signed-in editors can open it (proxy.js + the check below), and every save checks again.
export default async function EditorPage() {
  await connection(); // always read fresh data from the database

  // Authentication: who is this? Authorisation: are they allowed to edit?
  const { user, isEditor } = await getEditor();
  if (!user) redirect("/auth/sign-in");
  if (!isEditor) {
    return (
      <main id="main" className="container screen" tabIndex={-1}>
        <div className="screen-col flow">
          <h1>Not an editor account</h1>
          <p>You are signed in as {user.email}, but only GeoLens editors can change the story.</p>
          <form action={signOut}><button type="submit" className="button button--secondary">Sign out</button></form>
        </div>
      </main>
    );
  }

  const story = await getStory();
  const claims = story
    ? await sql`
        select id, kind, point, side, body, status, event_date::text as event_date, created_by from claims
        where story_id = ${story.id}
        order by kind, event_date nulls last, created_at`
    : [];
  const points = [...new Set(claims.filter((c) => c.kind === "account").map((c) => c.point))].sort();
  const [{ next }] = story
    ? await sql`select coalesce(max(number), 0) + 1 as next from sources where story_id = ${story.id}`
    : [{ next: 1 }];

  const describe = (c) =>
    c.kind === "account" ? `${c.side}'s account` : c.kind === "timeline" ? `${c.event_date}: ${c.point}` : kindLabels[c.kind];

  return (
    <main id="main" className="container screen" tabIndex={-1}>
      <div className="screen-col flow">
        <div className="flow--tight">
          <p className="eyebrow">Editor</p>
          <h1>Edit the story</h1>
        </div>
        <p className="summary">{story ? story.title : "No story found"}. Add sources first, then the claims that point to them.</p>
        <div className="signed-in">
          <p>Signed in as <strong>{user.email}</strong></p>
          <form action={signOut}><button type="submit" className="button button--secondary">Sign out</button></form>
        </div>

        <section className="flow--mid" aria-labelledby="source-heading">
          <h2 id="source-heading">Add a source</h2>
          <SourceForm nextNumber={next} />
        </section>

        <section className="flow--mid" aria-labelledby="account-heading">
          <h2 id="account-heading">Add a side's account</h2>
          <AccountForm points={points} />
        </section>

        <section className="flow--mid" aria-labelledby="claim-heading">
          <h2 id="claim-heading">Add a Quick Brief point, timeline entry or summary</h2>
          <ClaimForm />
        </section>

        <section className="flow--mid" aria-labelledby="story-heading">
          <h2 id="story-heading">Background and review</h2>
          <StoryForm background={story?.background} reviewedOn={story?.reviewed_on} />
        </section>

        <section className="flow--mid" aria-labelledby="status-heading">
          <h2 id="status-heading">Change a status</h2>
          {claims.length === 0 && <p>Nothing added yet.</p>}
          <ul className="status-list" role="list">
            {claims.map((c) => (
              <li className="account-card" key={c.id}>
                <div className="account-head">
                  <h3>{describe(c)}</h3>
                  <StatusBadge status={c.status} />
                </div>
                {c.kind === "account" && <p className="account-who">{c.point}</p>}
                <p>{c.body}</p>
                {c.created_by !== user.id && <p className="field__hint">Added by another editor (or before sign-in), so only they can change it.</p>}
                <StatusForm id={c.id} status={c.status} label={describe(c)} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
