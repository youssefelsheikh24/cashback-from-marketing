import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || "cashback-fallback-dev-secret-change-me"
);
const COOKIE_NAME = "cashback_admin_session";

/**
 * Edge middleware — first line of defence for the admin area.
 *
 * Anyone hitting /admin (except /admin/login) without a valid session cookie
 * is redirected to the login page. API routes additionally re-check auth on
 * the server, so this is defence-in-depth, not the only gate.
 */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isLoginPage = pathname === "/admin/login";
  const token = req.cookies.get(COOKIE_NAME)?.value;

  let isValid = false;
  if (token) {
    try {
      await jwtVerify(token, SECRET_KEY);
      isValid = true;
    } catch {
      isValid = false;
    }
  }

  // Unauthenticated user trying to reach a protected admin page.
  if (!isValid && pathname.startsWith("/admin") && !isLoginPage) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  // Already authenticated but visiting the login page → send to dashboard.
  if (isValid && isLoginPage) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
