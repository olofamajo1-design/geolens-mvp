"use server";

import { redirect } from "next/navigation";
import { auth } from "../../lib/auth/server";

export async function signUp(prevState, formData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const errors = {};
  if (!name) errors.name = "Enter your name.";
  else if (name.length > 100) errors.name = "Keep your name to 100 characters or less.";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address.";
  if (password.length < 8) errors.password = "Use at least 8 characters.";
  else if (password.length > 128) errors.password = "Use 128 characters or fewer.";
  if (Object.keys(errors).length > 0) return { errors, values: { name, email } };

  const { error } = await auth.signUp.email({ name, email, password });
  if (error) {
    // The real reason stays in the server log; the browser gets a fixed message that reveals nothing.
    console.error("Sign-up failed:", error);
    return { errors: { form: "We couldn't create the account. Check your details and try again." }, values: { name, email } };
  }
  redirect("/editor");
}

export async function signIn(prevState, formData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password || email.length > 254 || password.length > 128) {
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
