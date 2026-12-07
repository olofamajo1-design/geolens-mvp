// Next.js 16 proxy: anyone who is not signed in and opens /editor is sent to the sign-in page.
// The editor page and every save action also check for themselves (a redirect alone is not enough).
import { auth } from "./lib/auth/server";

export default auth.middleware({ loginUrl: "/auth/sign-in" });

export const config = { matcher: ["/editor/:path*"] };
