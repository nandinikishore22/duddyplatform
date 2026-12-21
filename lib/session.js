// Signed, httpOnly session cookie. Holds the Duddy profile only, no tokens.

import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "dm_session";
export const STATE_COOKIE = "dm_oauth_state";
const WEEK = 60 * 60 * 24 * 7;

function secret() {
  const value = process.env.SESSION_SECRET;
  if (value) return value;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set in production");
  }
  return "dev-only-secret-change-me";
}

function sign(payload) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function seal(data) {
  const payload = Buffer.from(JSON.stringify(data)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function unseal(token) {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (data.exp && data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export function setSession(response, user) {
  response.cookies.set(SESSION_COOKIE, seal({ user, exp: Date.now() + WEEK * 1000 }), {
    ...cookieOptions,
    maxAge: WEEK,
  });
  return response;
}

export async function getSessionUser() {
  const store = await cookies();
  return unseal(store.get(SESSION_COOKIE)?.value)?.user ?? null;
}
