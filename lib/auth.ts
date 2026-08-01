// lib/auth.ts
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";

const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
const SESSION_COOKIE = "salio_session";

export async function hashValue(value: string) {
  return bcrypt.hash(value, 12);
}

export async function verifyValue(value: string, hash: string) {
  return bcrypt.compare(value, hash);
}

export async function createSession(
  userId: number,
  role: "user" | "admin",
  onboardingComplete: boolean,
) {
  const token = await new SignJWT({ userId, role, onboardingComplete })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secret);

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getSession(): Promise<{
  userId: number;
  role: "user" | "admin";
  onboardingComplete: boolean;
} | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    return {
      userId: payload.userId as number,
      role: payload.role as "user" | "admin",
      onboardingComplete: payload.onboardingComplete as boolean,
    };
  } catch {
    return null;
  }
}

// Re-signs the session cookie after onboarding finishes, so the JWT's
// onboardingComplete claim flips to true without forcing a logout/login.
// Pulls the current role from the existing session rather than the DB,
// since role doesn't change here — only onboardingComplete does.
export async function refreshSession(userId: number) {
  const current = await getSession();
  const role = current?.role ?? "user";
  await createSession(userId, role, true);
}

export async function requireAuth() {
  const session = await getSession();
  if (!session) throw new Response("Unauthorized", { status: 401 });
  return session;
}

// The real protection: every query must be scoped to the logged-in user's own id.
// Never trust a userId passed in from the client — always pull it from the session.
export async function requireOwnUserId(): Promise<number> {
  const session = await requireAuth();
  return session.userId;
}

export function requireAdmin(session: { role: string }) {
  if (session.role !== "admin")
    throw new Response("Forbidden", { status: 403 });
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}
