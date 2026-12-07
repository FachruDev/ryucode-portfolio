import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// Optimistic check only: sends visitors without a session cookie to the login page.
// The real check is requireAdmin() in every admin page and server action.
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/admin/masuk") return NextResponse.next();
  if (!getSessionCookie(request, { cookiePrefix: "ryucode" })) {
    return NextResponse.redirect(new URL("/admin/masuk", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/pratinjau/:path*"],
};
