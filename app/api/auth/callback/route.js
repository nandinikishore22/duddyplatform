import { NextResponse } from "next/server";
import { exchangeCodeForUser, isSsoConfigured } from "@/lib/duddy";
import { STATE_COOKIE, setSession, unseal } from "@/lib/session";
import { safeNext } from "@/lib/format";

// Duddy redirects back here with ?code and ?state after the user approves sign-in.
export async function GET(request) {
  const url = new URL(request.url);
  const fail = (reason) => {
    const login = new URL("/login", url.origin);
    login.searchParams.set("error", reason);
    const response = NextResponse.redirect(login);
    response.cookies.delete(STATE_COOKIE);
    return response;
  };

  if (!isSsoConfigured()) return fail("not_configured");

  const saved = unseal(request.cookies.get(STATE_COOKIE)?.value);
  const code = url.searchParams.get("code");
  if (!saved || !code || saved.state !== url.searchParams.get("state")) return fail("state");

  try {
    const redirectUri = new URL("/api/auth/callback", url.origin).toString();
    const user = await exchangeCodeForUser({ code, redirectUri });
    const response = NextResponse.redirect(new URL(safeNext(saved.next), url.origin));
    response.cookies.delete(STATE_COOKIE);
    return setSession(response, user);
  } catch (error) {
    console.error(error);
    return fail("exchange");
  }
}
