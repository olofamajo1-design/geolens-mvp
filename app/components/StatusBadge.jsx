// A verification status, always shown as a word AND an icon (never colour alone).
const statuses = {
  confirmed: { label: "Confirmed", icon: "✓", className: "badge badge--success" },
  disputed: { label: "Disputed", icon: "⚠︎", className: "badge badge--warning" },
  unverified: { label: "Unverified", icon: "?", className: "badge badge--neutral" },
  unknown: { label: "Unknown", icon: "–", className: "badge badge--outline" },
};

export const statusKeys = Object.keys(statuses);

export default function StatusBadge({ status }) {
  const s = statuses[status] ?? statuses.unknown;
  return (
    <span className={s.className}>
      <span aria-hidden="true">{s.icon}</span> {s.label}
    </span>
  );
}

// The legend that explains each status.
export function StatusLegend() {
  const meanings = {
    confirmed: "At least two independent sources, or one original record.",
    disputed: "Sources disagree about it.",
    unverified: "We have not been able to check it yet.",
    unknown: "There is no reliable information yet.",
  };
  return (
    <section className="legend" aria-labelledby="legend-heading">
      <h2 id="legend-heading">What the labels mean</h2>
      <dl className="legend-list">
        {statusKeys.map((key) => (
          <div className="legend-row" key={key}>
            <dt><StatusBadge status={key} /></dt>
            <dd>{meanings[key]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
