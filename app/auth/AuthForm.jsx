"use client";

import Link from "next/link";
import { useActionState } from "react";
import Field from "../editor/Field";
import { signIn, signUp } from "./actions";

// Sign-in and sign-up share one form, styled with the design tokens.
export default function AuthForm({ mode }) {
  const isSignUp = mode === "sign-up";
  const [state, formAction, pending] = useActionState(isSignUp ? signUp : signIn, { errors: {}, values: {} });
  const e = state.errors ?? {};
  const v = state.values ?? {};

  return (
    <form action={formAction} className="editor-form" noValidate>
      {Object.keys(e).length > 0 && (
        <div className="alert alert--error" role="alert">
          <span className="alert__icon" aria-hidden="true">!</span>
          <div>
            <p className="alert__title">{isSignUp ? "The account was not created" : "You are not signed in"}</p>
            <p>{e.form ?? "Fix the fields marked below."}</p>
          </div>
        </div>
      )}

      {isSignUp && (
        <Field id="name" label="Name" error={e.name}>
          <input id="name" name="name" autoComplete="name" defaultValue={v.name} aria-invalid={!!e.name} />
        </Field>
      )}
      <Field id="email" label="Email" error={e.email}>
        <input id="email" name="email" type="email" autoComplete="email" defaultValue={v.email} aria-invalid={!!e.email} />
      </Field>
      <Field id="password" label="Password" hint={isSignUp ? "At least 8 characters." : undefined} error={e.password}>
        <input id="password" name="password" type="password" autoComplete={isSignUp ? "new-password" : "current-password"}
          aria-invalid={!!e.password} aria-describedby={isSignUp ? "password-hint" : undefined} />
      </Field>

      <button type="submit" className="button button--primary" disabled={pending} aria-busy={pending}>
        {pending ? "Please wait…" : isSignUp ? "Create account" : "Sign in"}
      </button>
      <p>
        {isSignUp ? "Already have an account? " : "No account yet? "}
        <Link href={isSignUp ? "/auth/sign-in" : "/auth/sign-up"}>{isSignUp ? "Sign in" : "Create one"}</Link>
      </p>
    </form>
  );
}
