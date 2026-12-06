import Link from "next/link";
import { connection } from "next/server";
import { getStory, sql } from "../../lib/db";
import StatusBadge, { StatusLegend } from "../components/StatusBadge";

export const metadata = { title: "Who says what | GeoLens" };

// Who says what (design/screens/accounts.html): each disputed point with each side's account.
export default async function AccountsPage() {
  await connection(); // always read fresh data from the database
  const story = await getStory();
  const claims = story
    ? await sql`
        select c.id, c.kind, c.point, c.side, c.claimed_by, c.body, c.status,
               s.number as source_number, s.publisher as source_publisher
        from claims c
        left join sources s on s.id = c.source_id
        where c.story_id = ${story.id} and c.kind in ('account', 'agree', 'disagree')
        order by c.created_at`
    : [];

  // Group accounts by disputed point, in the order the points were first added.
  const points = [];
  for (const c of claims.filter((c) => c.kind === "account")) {
    let group = points.find((p) => p.point === c.point);
    if (!group) points.push((group = { point: c.point, accounts: [] }));
    group.accounts.push(c);
  }
  const agree = claims.filter((c) => c.kind === "agree");
  const disagree = claims.filter((c) => c.kind === "disagree");

  return (
    <main id="main" className="container screen" tabIndex={-1}>
      <div className="screen-col flow">
        <div className="flow--tight">
          <Link className="back-link" href="/timeline" aria-label="Back to Timeline"><span aria-hidden="true">←</span> Timeline</Link>
          <h1>Who says what</h1>
        </div>

        {points.length === 0 && (
          <div className="alert alert--info">
            <span className="alert__icon" aria-hidden="true">i</span>
            <div>
              <p className="alert__title">No accounts yet</p>
              <p>Accounts appear here once the editor adds them.</p>
            </div>
          </div>
        )}

        {points.map((group, i) => (
          <section className="flow--mid" key={group.point} aria-labelledby={`point-${i + 1}-heading`}>
            <h2 id={`point-${i + 1}-heading`}>Disputed point {i + 1}: {group.point}</h2>
            <div className="account-pair">
              {group.accounts.map((a) => (
                <article className="account-card" key={a.id}>
                  <div className="account-head">
                    <h3><span className="sr-only">Point {i + 1}: </span>{a.side} says</h3>
                    <StatusBadge status={a.status} />
                  </div>
                  <p className="account-who">{a.claimed_by}</p>
                  <p>{a.body}</p>
                  {a.source_number && (
                    <Link className="source-link" href={`/sources#source-${a.source_number}`}>
                      Source {a.source_number}: {a.source_publisher}
                    </Link>
                  )}
                </article>
              ))}
            </div>
          </section>
        ))}

        {agree.length > 0 && (
          <section className="summary-box" aria-labelledby="agree-heading">
            <h2 id="agree-heading">Where they agree</h2>
            {agree.map((c) => <p key={c.id}>{c.body}</p>)}
          </section>
        )}
        {disagree.length > 0 && (
          <section className="summary-box" aria-labelledby="disagree-heading">
            <h2 id="disagree-heading">Where they disagree</h2>
            {disagree.map((c) => <p key={c.id}>{c.body}</p>)}
          </section>
        )}

        <StatusLegend />

        <Link className="button button--primary button--block" href="/sources">Check the sources</Link>
      </div>
    </main>
  );
}
