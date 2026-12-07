// Sign-in (authentication) with Neon Auth, and the editor list (authorisation).
import { createNeonAuth } from "@neon/auth/next/server";

export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL,
  cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET },
});

// Anyone can create an account, so being signed in is not enough to edit.
// Only the emails in EDITOR_EMAILS (comma-separated, in .env.local) are editors.
const editorEmails = (process.env.EDITOR_EMAILS ?? "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

export async function getEditor() {
  const { data } = await auth.getSession();
  const user = data?.user ?? null;
  if (!user) return { user: null, isEditor: false };
  return { user, isEditor: editorEmails.includes(String(user.email ?? "").toLowerCase()) };
}
