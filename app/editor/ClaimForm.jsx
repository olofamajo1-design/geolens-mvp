"use client";

import { useActionState } from "react";
import { addClaim } from "./actions";
import Field from "./Field";

const kinds = [
  { value: "brief", label: "Quick Brief point" },
  { value: "timeline", label: "Timeline entry" },
  { value: "agree", label: "Where they agree" },
  { value: "disagree", label: "Where they disagree" },
];

const statusOptions = [
  { value: "confirmed", label: "Confirmed" },
  { value: "disputed", label: "Disputed" },
  { value: "unverified", label: "Unverified" },
  { value: "unknown", label: "Unknown" },
];

// Add a Quick Brief point, a timeline entry, or a "where they agree / disagree" summary.
export default function ClaimForm() {
  const [state, formAction, pending] = useActionState(addClaim, { ok: false, errors: {}, values: {} });
  const v = state.values ?? {};
  const e = state.errors ?? {};
  const p = "claim-"; // keeps these field ids apart from the other forms on the page
  const described = (id, hint) =>
    [hint ? `${p}${id}-hint` : null, e[id] ? `${p}${id}-error` : null].filter(Boolean).join(" ") || undefined;
  const savedLabel = kinds.find((k) => k.value === v.kind)?.label ?? "Item";

  return (
    <form action={formAction} className="editor-form" noValidate key={state.savedAt ?? "claim-form"}>
      {state.ok && (
        <div className="alert alert--info" role="status">
          <span className="alert__icon" aria-hidden="true">✓</span>
          <div><p className="alert__title">{savedLabel} saved</p></div>
        </div>
      )}
      {Object.keys(e).length > 0 && (
        <div className="alert alert--error" role="alert">
          <span className="alert__icon" aria-hidden="true">!</span>
          <div>
            <p className="alert__title">It was not saved</p>
            <p>{e.form ?? "Fix the fields marked below, then save again."}</p>
          </div>
        </div>
      )}

      <Field id={`${p}kind`} label="Where does this go?" error={e.kind}>
        <select id={`${p}kind`} name="kind" defaultValue={v.kind ?? "brief"} aria-invalid={!!e.kind} aria-describedby={described("kind", false)}>
          {kinds.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
        </select>
      </Field>

      <Field id={`${p}event_date`} label="Date (timeline entries only)" error={e.event_date}>
        <input id={`${p}event_date`} name="event_date" type="date" defaultValue={v.event_date}
          aria-invalid={!!e.event_date} aria-describedby={described("event_date", false)} />
      </Field>

      <Field id={`${p}heading`} label="Short title (timeline entries only)" hint="For example: Russia annexes Crimea." error={e.heading}>
        <input id={`${p}heading`} name="heading" defaultValue={v.heading} maxLength={200}
          aria-invalid={!!e.heading} aria-describedby={described("heading", true)} />
      </Field>

      <Field id={`${p}body`} label="Text" hint="300 characters or less, in neutral words." error={e.body}>
        <textarea id={`${p}body`} name="body" rows={3} defaultValue={v.body}
          aria-invalid={!!e.body} aria-describedby={described("body", true)} />
      </Field>

      <Field id={`${p}status`} label="Status" error={e.status}>
        <select id={`${p}status`} name="status" defaultValue={v.status ?? ""} aria-invalid={!!e.status} aria-describedby={described("status", false)}>
          <option value="" disabled>Choose a status</option>
          {statusOptions.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </Field>

      <Field id={`${p}source_number`} label="Source number (optional)" hint="The number of a source already added, like 3." error={e.source_number}>
        <input id={`${p}source_number`} name="source_number" inputMode="numeric" defaultValue={v.source_number}
          aria-invalid={!!e.source_number} aria-describedby={described("source_number", true)} />
      </Field>

      <button type="submit" className="button button--primary" disabled={pending} aria-busy={pending}>
        {pending && <span className="spinner" aria-hidden="true" />}
        {pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
