import Link from "next/link";
import { connection } from "next/server";
import { getStory, sql } from "../lib/db";
import StatusBadge, { StatusLegend } from "./components/StatusBadge";

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

// Home page = the Quick Brief screen (design/screens/quick-brief.html), read from the database.
export default async function Home() {
  await connection(); // always read fresh data from the database
  const story = await getStory();
  const brief = story
    ? await sql`
        select c.id, c.body, c.status, s.number as source_number
        from claims c left join sources s on s.id = c.source_id
        where c.story_id = ${story.id} and c.kind = 'brief'
        order by c.created_at`
    : [];

  return (
    <main id="main" className="container screen" tabIndex={-1}>
      <div className="screen-col flow">
        <div className="flow--tight">
          <p className="eyebrow">Geopolitics · Analysis</p>
          <h1>{story?.title ?? "What led to the Russia–Ukraine war"}</h1>
        </div>
        <p className="summary">{story?.summary}</p>

        {story?.reviewed_on ? (
          <p className="reviewed">Reviewed by the GeoLens editor · {formatDate(story.reviewed_on)}</p>
        ) : (
          <div className="alert alert--info">
            <span className="alert__icon" aria-hidden="true">i</span>
            <div>
              <p className="alert__title">Not yet reviewed</p>
              <p>This story is still being written and checked.</p>
            </div>
          </div>
        )}

        <section className="brief" aria-labelledby="brief-heading">
          <h2 id="brief-heading">Quick Brief</h2>
          {brief.length === 0 && <p>The Quick Brief points appear here once the editor adds them.</p>}
          <ul className="brief-list" role="list">
            {brief.map((point) => (
              <li className="brief-item" key={point.id}>
                <p>
                  {point.body}{" "}
                  {point.source_number && (
                    <Link className="source-ref" href={`/sources#source-${point.source_number}`}>
                      <span className="sr-only">Source </span>[{point.source_number}]
                    </Link>
                  )}
                </p>
                <StatusBadge status={point.status} />
              </li>
            ))}
          </ul>
        </section>

        <StatusLegend />

        <Link className="button button--primary button--block" href="/timeline">See how we got here</Link>
      </div>
    </main>
  );
}
