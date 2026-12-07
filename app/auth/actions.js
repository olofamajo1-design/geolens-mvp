"use server";

import { redirect } from "next/navigation";
import { auth } from "../../lib/auth/server";

export async function signUp(prevState, formData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const errors = {};
  if (!name) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address.";
  if (password.length < 8) errors.password = "Use at least 8 characters.";
  if (Object.keys(errors).length > 0) return { errors, values: { name, email } };

  const { error } = await auth.signUp.email({ name, email, password });
  if (error) return { errors: { form: error.message ?? "We couldn't create the account." }, values: { name, email } };
  redirect("/editor");
}

export async function signIn(prevState, formData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { errors: { form: "Enter your email and password." }, values: { email } };
  }
  const { error } = await auth.signIn.email({ email, password });
  // Same message whether the email or the password is wrong, so it reveals nothing.
  if (error) return { errors: { form: "That email and password don't match an account." }, values: { email } };
  redirect("/editor");
}

export async function signOut() {
  await auth.signOut();
  redirect("/");
}
