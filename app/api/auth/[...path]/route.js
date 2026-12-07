// Neon Auth's own endpoints (sign-in, sign-up, session) live under /api/auth/.
import { auth } from "../../../../lib/auth/server";

export const { GET, POST, PUT, PATCH, DELETE } = auth.handler();
