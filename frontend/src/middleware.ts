import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedRoutes = [
  "/watchlist", "/favorites", "/history", "/recommendations", "/settings",
  "/profile", "/continue-watching", "/notifications", "/subscription",
  "/admin", "/reviews", "/lists", "/multi-profiles"
];

export function middleware(request: NextRequest) {
  const token = request.cookies.get("movie-auth")?.value;
  const isAuthenticated = token ? true : false;
  const pathname = request.nextUrl.pathname;

  if (protectedRoutes.includes(pathname) && !isAuthenticated) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/watchlist", "/favorites", "/history", "/recommendations", "/settings",
    "/profile", "/continue-watching", "/notifications", "/subscription",
    "/admin", "/reviews", "/lists", "/multi-profiles"
  ],
};
