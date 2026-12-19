import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "jeevan360_session";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect /app and nested routes
  if (pathname === "/app" || pathname.startsWith("/app/")) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!token) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*"],
};
