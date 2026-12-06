import Link from "next/link";
import StatusBadge, { StatusLegend } from "./components/StatusBadge";

// Home page = the Quick Brief screen (design/screens/quick-brief.html; home.html points to it).
// Placeholder text until the real, sourced story is in the database.
const brief = [
  { text: "[Sample point 1 — to be sourced]", source: 1, status: "confirmed" },
  { text: "[Sample point 2 — to be sourced]", source: 2, status: "disputed" },
  { text: "[Sample point 3 — to be sourced]", source: 3, status: "confirmed" },
  { text: "[Sample point 4 — to be sourced]", source: 4, status: "unverified" },
];

export default function Home() {
  return (
    <main id="main" className="container screen" tabIndex={-1}>
      <div className="screen-col flow">
        <div className="flow--tight">
          <p className="eyebrow">Geopolitics · Analysis</p>
          <h1>What led to the Russia–Ukraine war</h1>
        </div>
        <p className="summary">The background, a dated timeline and what each side says, in one place.</p>

        <div className="alert alert--info">
          <span className="alert__icon" aria-hidden="true">i</span>
          <div>
            <p className="alert__title">Design sample</p>
            <p>Placeholder text, not yet fact-checked.</p>
          </div>
        </div>

        <p className="reviewed">Reviewed by the GeoLens editor · [date]</p>

        <section className="brief" aria-labelledby="brief-heading">
          <h2 id="brief-heading">Quick Brief</h2>
          <ul className="brief-list" role="list">
            {brief.map((point) => (
              <li className="brief-item" key={point.source}>
                <p>
                  {point.text}{" "}
                  <span className="source-ref"><span className="sr-only">Source </span>[{point.source}]</span>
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
