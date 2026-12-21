// Everything that talks to Duddy lives here.
//
// Duddy does not document a public sign-in, messaging or clone API yet, so each
// function has two paths: the real call (used once the env vars in .env.example
// are filled in) and a demo path that simulates the result so the marketplace
// can be developed and reviewed end to end.

import "server-only";

export const duddyConfig = {
  appUrl: process.env.NEXT_PUBLIC_DUDDY_APP_URL || "https://app.duddy.io",
  authorizeUrl: process.env.DUDDY_AUTHORIZE_URL || "",
  tokenUrl: process.env.DUDDY_TOKEN_URL || "",
  userInfoUrl: process.env.DUDDY_USERINFO_URL || "",
  clientId: process.env.DUDDY_CLIENT_ID || "",
  clientSecret: process.env.DUDDY_CLIENT_SECRET || "",
  apiUrl: process.env.DUDDY_API_URL || "",
  apiKey: process.env.DUDDY_API_KEY || "",
};

export function isSsoConfigured() {
  const { authorizeUrl, tokenUrl, userInfoUrl, clientId, clientSecret } = duddyConfig;
  return Boolean(authorizeUrl && tokenUrl && userInfoUrl && clientId && clientSecret);
}

// Demo sign-in is on in development, and in production only when asked for.
export function isDemoLoginAllowed() {
  if (isSsoConfigured()) return false;
  return process.env.NODE_ENV !== "production" || process.env.DUDDY_DEMO_LOGIN === "true";
}

export const demoUser = {
  id: "demo-user",
  name: "Demo Builder",
  email: "demo@example.com",
  demo: true,
};

export function buildAuthorizeUrl({ redirectUri, state }) {
  const url = new URL(duddyConfig.authorizeUrl);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", duddyConfig.clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("scope", "profile email projects:clone");
  url.searchParams.set("state", state);
  return url.toString();
}

// Standard OAuth 2.0 authorization-code exchange, then a profile lookup.
export async function exchangeCodeForUser({ code, redirectUri }) {
  const tokenResponse = await fetch(duddyConfig.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: duddyConfig.clientId,
      client_secret: duddyConfig.clientSecret,
    }),
  });
  if (!tokenResponse.ok) throw new Error(`Duddy token exchange failed (${tokenResponse.status})`);
  const { access_token: accessToken } = await tokenResponse.json();

  const profileResponse = await fetch(duddyConfig.userInfoUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!profileResponse.ok) throw new Error(`Duddy profile lookup failed (${profileResponse.status})`);
  const profile = await profileResponse.json();

  return {
    id: String(profile.id ?? profile.sub),
    name: profile.name ?? profile.email,
    email: profile.email,
    avatar: profile.picture ?? profile.avatar ?? null,
  };
}

async function callDuddyApi(path, body) {
  const response = await fetch(`${duddyConfig.apiUrl}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${duddyConfig.apiKey}`,
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Duddy API ${path} failed (${response.status})`);
  return response.json();
}

// Demo inbox: kept in memory so a dev session can inspect what was sent.
const demoInbox = [];

export async function sendDeveloperMessage({ user, app, topic, message }) {
  if (duddyConfig.apiUrl) {
    return callDuddyApi("/marketplace/messages", {
      fromUserId: user.id,
      developer: app.developer.slug,
      app: app.slug,
      topic,
      message,
    });
  }
  const record = { id: `msg_${demoInbox.length + 1}`, at: new Date().toISOString(), from: user.id, app: app.slug, topic, message };
  demoInbox.push(record);
  return { id: record.id, demo: true };
}

// mode "edit": copy the project into the user's workspace and open the builder.
// mode "apk":  copy the project and queue an Android build of the copy.
export async function cloneProject({ user, app, mode, name }) {
  if (duddyConfig.apiUrl) {
    return callDuddyApi("/marketplace/clones", {
      userId: user.id,
      sourceApp: app.slug,
      name,
      build: mode === "apk" ? "android-apk" : null,
    });
  }
  return {
    demo: true,
    projectUrl: `${duddyConfig.appUrl}/project/apps`,
    build: mode === "apk" ? { target: "android-apk", status: "queued" } : null,
  };
}
