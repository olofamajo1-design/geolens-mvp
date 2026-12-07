import Link from "next/link";
import { connection } from "next/server";
import { getStory, sql } from "../../lib/db";
import SaveStory from "./SaveStory";

export const metadata = { title: "Sources | GeoLens" };

function formatDate(value) {
  if (!value) return null;
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

// Sources (design/screens/sources.html): Must 3, numbered sources with publisher, date and a working link.
export default async function SourcesPage() {
  await connection(); // always read fresh data from the database
  const story = await getStory();
  const sources = story
    ? await sql`select number, publisher, title, published_on::text as published_on, url from sources where story_id = ${story.id} order by number`
    : [];

  return (
    <main id="main" className="container screen" tabIndex={-1}>
      <div className="screen-col flow">
        <div className="flow--tight">
          <Link className="back-link" href="/accounts" aria-label="Back to Who says what"><span aria-hidden="true">←</span> Who says what</Link>
          <h1>Sources</h1>
        </div>

        <section className="flow--mid" aria-labelledby="sources-heading">
          <h2 id="sources-heading">Where each number comes from</h2>
          {sources.length === 0 && <p>No sources yet. They appear here once the editor adds them.</p>}
          <ol className="source-list" role="list">
            {sources.map((s) => (
              <li className="source-item" id={`source-${s.number}`} key={s.number}>
                <p className="source-num"><span className="sr-only">Source </span>[{s.number}]</p>
                <p className="source-publisher">{s.publisher}</p>
                <p>{s.title}</p>
                {s.published_on && <p className="source-date">{formatDate(s.published_on)}</p>}
                {/* Only https links are shown, even if another kind got into the database somehow. */}
                {s.url.startsWith("https://") && (
                  <a className="source-link" href={s.url} target="_blank" rel="noopener noreferrer"
                     aria-label={`Open source ${s.number}: ${s.publisher} (opens in a new tab)`}>
                    Open source
                  </a>
                )}
              </li>
            ))}
          </ol>
        </section>

        {story?.reviewed_on && (
          <p className="reviewed">Last reviewed by the GeoLens editor on {new Date(story.reviewed_on).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</p>
        )}

        <SaveStory slug={story?.slug ?? "russia-ukraine-war"} />
      </div>
    </main>
  );
}
