import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

/**
 * Redirects unauthenticated visitors away from /admin/* to the login page.
 * This is a convenience, not the security boundary: every admin page and
 * server action also calls requireAdmin() (lib/auth.ts).
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();

  const secret = process.env.SESSION_SECRET;
  const token = request.cookies.get("krd_admin_session")?.value;

  if (secret && secret.length >= 32 && token) {
    try {
      await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ["HS256"] });
      return NextResponse.next();
    } catch {
      // fall through to redirect
    }
  }

  return NextResponse.redirect(new URL("/admin/login", request.url));
}

export const config = {
  matcher: "/admin/:path*",
};
