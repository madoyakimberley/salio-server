// middleware.ts (project root, same level as app/)
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
const SESSION_COOKIE = "salio_session";

async function readSession(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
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

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await readSession(req);

  const isAuthPage = pathname === "/login" || pathname === "/signup";
  const isOnboardingPage = pathname.startsWith("/onboarding");
  const isProtectedPage = pathname.startsWith("/dashboard");

  // Not logged in, trying to reach anything gated -> /login
  if (!session && (isProtectedPage || isOnboardingPage)) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (session) {
    // Logged in but hasn't finished onboarding -> lock them to /onboarding
    if (!session.onboardingComplete && isProtectedPage) {
      return NextResponse.redirect(new URL("/onboarding", req.url));
    }
    // Already finished onboarding -> no reason to see it again
    if (session.onboardingComplete && isOnboardingPage) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    // Already logged in -> no reason to see login/signup
    if (isAuthPage) {
      return NextResponse.redirect(
        new URL(
          session.onboardingComplete ? "/dashboard" : "/onboarding",
          req.url,
        ),
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/onboarding/:path*", "/login", "/signup"],
};
