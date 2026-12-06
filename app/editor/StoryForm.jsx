"use client";

import { useActionState } from "react";
import { updateStory } from "./actions";
import Field from "./Field";

// The background paragraph on the Timeline page, and the "last reviewed" date.
export default function StoryForm({ background, reviewedOn }) {
  const [state, formAction, pending] = useActionState(updateStory, { ok: false, message: "", values: {} });
  const value = state.values?.background ?? background ?? "";

  return (
    <form action={formAction} className="editor-form">
      <Field id="background" label="Background" hint="A short paragraph on how the situation began. It shows at the top of the Timeline page.">
        <textarea id="background" name="background" rows={6} defaultValue={value} aria-describedby="background-hint" />
      </Field>
      <div className="field">
        <label className="checkbox-label">
          <input type="checkbox" name="mark_reviewed" /> I have reviewed the whole story today
        </label>
        <p className="field__hint">{reviewedOn ? `Last reviewed: ${reviewedOn}` : "Not reviewed yet."}</p>
      </div>
      <button type="submit" className="button button--primary" disabled={pending} aria-busy={pending}>
        {pending ? "Saving…" : "Save story details"}
      </button>
      <p className={state.ok ? "status-form__msg" : "status-form__msg status-form__msg--error"} aria-live="polite">{state.message}</p>
    </form>
  );
}
