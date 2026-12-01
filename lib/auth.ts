import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { scrypt, timingSafeEqual } from "node:crypto";

/**
 * Single-admin authentication for the dashboard.
 *
 * Credentials live in environment variables (never in the database or code):
 *   ADMIN_EMAIL          the login email
 *   ADMIN_PASSWORD_HASH  generated with `npm run hash-password`
 *   SESSION_SECRET       32+ random characters, signs the session cookie
 *
 * Sessions are a signed (HS256) JWT in an httpOnly cookie, valid for 8 hours.
 */

export const SESSION_COOKIE = "krd_admin_session";
const SESSION_HOURS = 8;

export type AdminConfig = { email: string; passwordHash: string; secret: string };

export function getAdminConfig(): AdminConfig | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const secret = process.env.SESSION_SECRET;
  if (!email || !passwordHash || !secret || secret.length < 32) return null;
  return { email, passwordHash, secret };
}

function scryptAsync(password: string, salt: Buffer, keylen: number, opts: { N: number; r: number; p: number }) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, keylen, opts, (err, key) => (err ? reject(err) : resolve(key)));
  });
}

/** Verifies against a hash produced by scripts/hash-password.mjs (scrypt:N:r:p:salt:hash). */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, n, r, p, salt, hash] = stored.split(":");
  if (scheme !== "scrypt" || !n || !r || !p || !salt || !hash) return false;
  try {
    const expected = Buffer.from(hash, "base64url");
    const actual = await scryptAsync(password, Buffer.from(salt, "base64url"), expected.length, {
      N: Number(n),
      r: Number(r),
      p: Number(p),
    });
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

/** Constant-time string comparison (used for the email). */
export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

const encode = (secret: string) => new TextEncoder().encode(secret);

export async function createSession(email: string): Promise<void> {
  const config = getAdminConfig();
  if (!config) throw new Error("Admin auth is not configured.");

  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(email)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(encode(config.secret));

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_HOURS * 60 * 60,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<{ email: string } | null> {
  // Read cookies FIRST. Any route that checks the session must be rendered per
  // request; returning early before touching cookies() would let Next.js
  // prerender it at build time (when no admin env vars exist) and bake the
  // "signed out" result into a static page.
  const token = (await cookies()).get(SESSION_COOKIE)?.value;

  const config = getAdminConfig();
  if (!config || !token) return null;

  try {
    const { payload } = await jwtVerify(token, encode(config.secret), { algorithms: ["HS256"] });
    // The session is only valid for the currently configured admin.
    if (!payload.sub || !safeEqual(payload.sub, config.email)) return null;
    return { email: payload.sub };
  } catch {
    return null;
  }
}

/** Call at the top of every admin page and server action — the proxy is only a convenience redirect. */
export async function requireAdmin(): Promise<{ email: string }> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}
