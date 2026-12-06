"use client";

import Link from "next/link";
import { useActionState } from "react";
import { addAccount } from "./actions";

const initialState = { ok: false, errors: {}, values: {} };

const statusOptions = [
  { value: "confirmed", label: "Confirmed" },
  { value: "disputed", label: "Disputed" },
  { value: "unverified", label: "Unverified" },
  { value: "unknown", label: "Unknown" },
];

function Field({ id, label, hint, error, children }) {
  return (
    <div className={error ? "field field--error" : "field"}>
      <label htmlFor={id}>{label}</label>
      {hint && <p className="field__hint" id={`${id}-hint`}>{hint}</p>}
      {children}
      {error && <p className="field__error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}

export default function AccountForm({ points }) {
  const [state, formAction, pending] = useActionState(addAccount, initialState);
  const v = state.values ?? {};
  const e = state.errors ?? {};
  const described = (id, hint) =>
    [hint ? `${id}-hint` : null, e[id] ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;

  return (
    <form action={formAction} className="editor-form" noValidate key={state.savedAt ?? "form"}>
      {state.ok && (
        <div className="alert alert--info" role="status">
          <span className="alert__icon" aria-hidden="true">✓</span>
          <div>
            <p className="alert__title">Account saved</p>
            <p><Link href="/accounts">See it on Who says what</Link></p>
          </div>
        </div>
      )}
      {Object.keys(e).length > 0 && (
        <div className="alert alert--error" role="alert">
          <span className="alert__icon" aria-hidden="true">!</span>
          <div>
            <p className="alert__title">The account was not saved</p>
            <p>{e.form ?? "Fix the fields marked below, then save again."}</p>
          </div>
        </div>
      )}

      <Field id="point" label="Disputed point" hint="The question the two sides disagree on. Reuse the same wording to add the other side." error={e.point}>
        <input id="point" name="point" list="point-list" defaultValue={v.point} required maxLength={200}
          aria-invalid={!!e.point} aria-describedby={described("point", true)} />
        <datalist id="point-list">
          {points.map((p) => <option key={p} value={p} />)}
        </datalist>
      </Field>

      <Field id="side" label="Side" hint="For example Ukraine or Russia." error={e.side}>
        <input id="side" name="side" list="side-list" defaultValue={v.side} required maxLength={60}
          aria-invalid={!!e.side} aria-describedby={described("side", true)} />
        <datalist id="side-list">
          <option value="Ukraine" />
          <option value="Russia" />
        </datalist>
      </Field>

      <Field id="claimed_by" label="Who makes the claim" hint="The official, office or outlet, for example the Ukrainian Ministry of Defence." error={e.claimed_by}>
        <input id="claimed_by" name="claimed_by" defaultValue={v.claimed_by} required maxLength={120}
          aria-invalid={!!e.claimed_by} aria-describedby={described("claimed_by", true)} />
      </Field>

      <Field id="body" label="The claim" hint="300 characters or less, in neutral words." error={e.body}>
        <textarea id="body" name="body" rows={4} defaultValue={v.body} required
          aria-invalid={!!e.body} aria-describedby={described("body", true)} />
      </Field>

      <Field id="status" label="Status" error={e.status}>
        <select id="status" name="status" defaultValue={v.status ?? ""} required
          aria-invalid={!!e.status} aria-describedby={described("status", false)}>
          <option value="" disabled>Choose a status</option>
          {statusOptions.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </Field>

      <Field id="source_number" label="Source number (optional)" hint="The number of a source already added, like 3. Leave blank if it isn't added yet." error={e.source_number}>
        <input id="source_number" name="source_number" inputMode="numeric" defaultValue={v.source_number}
          aria-invalid={!!e.source_number} aria-describedby={described("source_number", true)} />
      </Field>

      <button type="submit" className="button button--primary" disabled={pending} aria-busy={pending}>
        {pending && <span className="spinner" aria-hidden="true" />}
        {pending ? "Saving…" : "Save account"}
      </button>
    </form>
  );
}
