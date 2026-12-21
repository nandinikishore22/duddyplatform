import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { buildAuthorizeUrl, demoUser, isDemoLoginAllowed, isSsoConfigured } from "@/lib/duddy";
import { STATE_COOKIE, cookieOptions, seal, setSession } from "@/lib/session";
import { safeNext } from "@/lib/format";

// Starts "Continue with Duddy". Sends the browser to Duddy when SSO is configured,
// otherwise signs in the demo user (development only, unless explicitly enabled).
export async function GET(request) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next"));

  if (isSsoConfigured()) {
    const state = randomBytes(16).toString("hex");
    const redirectUri = new URL("/api/auth/callback", url.origin).toString();
    const response = NextResponse.redirect(buildAuthorizeUrl({ redirectUri, state }));
    response.cookies.set(STATE_COOKIE, seal({ state, next, exp: Date.now() + 10 * 60 * 1000 }), {
      ...cookieOptions,
      maxAge: 600,
    });
    return response;
  }

  if (isDemoLoginAllowed()) {
    return setSession(NextResponse.redirect(new URL(next, url.origin)), demoUser);
  }

  const login = new URL("/login", url.origin);
  login.searchParams.set("error", "not_configured");
  return NextResponse.redirect(login);
}
