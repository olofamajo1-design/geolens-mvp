"use client";

import { useActionState } from "react";
import { updateStatus } from "./actions";

const statusOptions = [
  { value: "confirmed", label: "Confirmed" },
  { value: "disputed", label: "Disputed" },
  { value: "unverified", label: "Unverified" },
  { value: "unknown", label: "Unknown" },
];

// Must 2: one small form per claim to change its status.
export default function StatusForm({ id, status, label }) {
  const [state, formAction, pending] = useActionState(updateStatus, { ok: false, message: "" });
  const selectId = `status-${id}`;

  return (
    <form action={formAction} className="status-form">
      <input type="hidden" name="id" value={id} />
      <div className="field">
        <label htmlFor={selectId}>Status for {label}</label>
        <select id={selectId} name="status" defaultValue={status}>
          {statusOptions.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>
      <button type="submit" className="button button--secondary" disabled={pending} aria-busy={pending}>
        {pending ? "Updating…" : "Update status"}
      </button>
      <p className={state.ok ? "status-form__msg" : "status-form__msg status-form__msg--error"} aria-live="polite">
        {state.message}
      </p>
    </form>
  );
}
