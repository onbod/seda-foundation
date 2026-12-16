import { NextResponse, type NextRequest } from "next/server";

/**
 * First line of protection for the CMS screens: without a session cookie,
 * every page except sign-in and password recovery redirects to /login.
 * The API still checks the session and role on every request, so this only
 * stops the admin screens from being shown to someone who isn't signed in.
 *
 * Skipped when:
 * - the API is on another site (NEXT_PUBLIC_API_URL set), because its
 *   cookies are then not visible here;
 * - demo sign-in is on (NEXT_PUBLIC_CMS_DEMO_LOGIN), which has no cookie.
 */
const ACCESS_COOKIE = "dbc_access_token";
const PUBLIC_PATHS = ["/login", "/forgot-password", "/reset-password", "/accept-invite"];

export function middleware(req: NextRequest) {
  if (process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_CMS_DEMO_LOGIN === "true") {
    return NextResponse.next();
  }
  // nextUrl.pathname is relative to the basePath (/cms).
  const path = req.nextUrl.pathname.replace(/^\/cms(?=\/|$)/, "") || "/";
  if (PUBLIC_PATHS.some((p) => path === p || path.startsWith(`${p}/`))) return NextResponse.next();
  if (req.cookies.has(ACCESS_COOKIE)) return NextResponse.next();

  const login = req.nextUrl.clone();
  login.pathname = "/login";
  login.search = path !== "/" && path !== "/dashboard" ? `?next=${encodeURIComponent(path)}` : "";
  return NextResponse.redirect(login);
}

export const config = {
  // Vercel Services can't deploy Edge functions; run on Node.js (stable since Next.js 15.5).
  runtime: "nodejs",
  // Every page, not Next's own files or the bundled images and icons.
  matcher: ["/((?!_next/|brand/|favicon|icon|apple-icon|.*\\.(?:png|jpg|jpeg|svg|webp|ico)$).*)"],
};
