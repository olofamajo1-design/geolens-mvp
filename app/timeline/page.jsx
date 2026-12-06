import Link from "next/link";
import { connection } from "next/server";
import { getStory, sql } from "../../lib/db";
import StatusBadge from "../components/StatusBadge";

export const metadata = { title: "How we got here | GeoLens" };

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

// Timeline (design/screens/timeline.html): the background paragraph and dated events, oldest first.
export default async function TimelinePage() {
  await connection(); // always read fresh data from the database
  const story = await getStory();
  const entries = story
    ? await sql`
        select c.id, c.point as title, c.body, c.status, c.event_date::text as event_date, s.number as source_number
        from claims c left join sources s on s.id = c.source_id
        where c.story_id = ${story.id} and c.kind = 'timeline'
        order by c.event_date, c.created_at`
    : [];

  return (
    <main id="main" className="container screen" tabIndex={-1}>
      <div className="screen-col flow">
        <div className="flow--tight">
          <Link className="back-link" href="/" aria-label="Back to Quick Brief"><span aria-hidden="true">←</span> Quick Brief</Link>
          <h1>How we got here</h1>
        </div>

        <section className="flow--tight" aria-labelledby="background-heading">
          <h2 id="background-heading">Background</h2>
          <p>{story?.background ?? "The background appears here once the editor adds it."}</p>
        </section>

        <section aria-labelledby="timeline-heading">
          <h2 id="timeline-heading">Timeline</h2>
          {entries.length === 0 && <p>Timeline entries appear here once the editor adds them.</p>}
          <ol className="timeline-list" role="list">
            {entries.map((e) => (
              <li className="timeline-item" key={e.id}>
                <p className="timeline-date"><time dateTime={e.event_date}>{formatDate(e.event_date)}</time></p>
                <h3>{e.title}</h3>
                <p>
                  {e.body}{" "}
                  {e.source_number && (
                    <Link className="source-ref" href={`/sources#source-${e.source_number}`}>
                      <span className="sr-only">Source </span>[{e.source_number}]
                    </Link>
                  )}
                </p>
                <StatusBadge status={e.status} />
              </li>
            ))}
          </ol>
        </section>

        <Link className="button button--primary button--block" href="/accounts">Compare what each side says</Link>
      </div>
    </main>
  );
}
