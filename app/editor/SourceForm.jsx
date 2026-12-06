"use client";

import Link from "next/link";
import { useActionState } from "react";
import { addSource } from "./actions";

const initialState = { ok: false, errors: {}, values: {} };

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

// Must 3: add a numbered source. Accounts can then point to it by number.
export default function SourceForm({ nextNumber }) {
  const [state, formAction, pending] = useActionState(addSource, initialState);
  const v = state.values ?? {};
  const e = state.errors ?? {};
  const described = (id, hint) =>
    [hint ? `${id}-hint` : null, e[id] ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;

  return (
    <form action={formAction} className="editor-form" noValidate key={state.savedAt ?? "source-form"}>
      {state.ok && (
        <div className="alert alert--info" role="status">
          <span className="alert__icon" aria-hidden="true">✓</span>
          <div>
            <p className="alert__title">Source [{state.savedNumber}] saved</p>
            <p><Link href={`/sources#source-${state.savedNumber}`}>See it on Sources</Link></p>
          </div>
        </div>
      )}
      {Object.keys(e).length > 0 && (
        <div className="alert alert--error" role="alert">
          <span className="alert__icon" aria-hidden="true">!</span>
          <div>
            <p className="alert__title">The source was not saved</p>
            <p>{e.form ?? "Fix the fields marked below, then save again."}</p>
          </div>
        </div>
      )}

      <Field id="number" label="Source number" hint="Shown as [1], [2] … on the page." error={e.number}>
        <input id="number" name="number" inputMode="numeric" defaultValue={v.number ?? String(nextNumber)} required
          aria-invalid={!!e.number} aria-describedby={described("number", true)} />
      </Field>

      <Field id="publisher" label="Publisher" hint="For example Reuters, the UN or a government ministry." error={e.publisher}>
        <input id="publisher" name="publisher" defaultValue={v.publisher} required maxLength={120}
          aria-invalid={!!e.publisher} aria-describedby={described("publisher", true)} />
      </Field>

      <Field id="title" label="Title" error={e.title}>
        <input id="title" name="title" defaultValue={v.title} required maxLength={250}
          aria-invalid={!!e.title} aria-describedby={described("title", false)} />
      </Field>

      <Field id="published_on" label="Date published (optional)" error={e.published_on}>
        <input id="published_on" name="published_on" type="date" defaultValue={v.published_on}
          aria-invalid={!!e.published_on} aria-describedby={described("published_on", false)} />
      </Field>

      <Field id="url" label="Link" hint="The full address, starting with https://" error={e.url}>
        <input id="url" name="url" type="url" defaultValue={v.url} required
          aria-invalid={!!e.url} aria-describedby={described("url", true)} />
      </Field>

      <button type="submit" className="button button--primary" disabled={pending} aria-busy={pending}>
        {pending && <span className="spinner" aria-hidden="true" />}
        {pending ? "Saving…" : "Save source"}
      </button>
    </form>
  );
}
