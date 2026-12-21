import { NextResponse } from "next/server";
import { cloneProject } from "@/lib/duddy";
import { getApp } from "@/lib/marketplace";
import { getSessionUser } from "@/lib/session";

// Clones a public project into the signed-in user's Duddy workspace.
// mode "edit" opens the copy in the builder; mode "apk" also queues an Android build.
export async function POST(request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in with Duddy to continue." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const mode = body?.mode === "apk" ? "apk" : body?.mode === "edit" ? "edit" : null;
  const app = body?.app ? getApp(body.app) : null;
  if (!app) return NextResponse.json({ error: "That app could not be found." }, { status: 404 });
  if (!mode) return NextResponse.json({ error: "Choose how you want to use this app." }, { status: 400 });
  if (!app.allowClone) {
    return NextResponse.json({ error: "The developer shares this app as a showcase, so it can't be copied." }, { status: 403 });
  }

  const name = (typeof body?.name === "string" ? body.name.trim() : "").slice(0, 40) || app.name;

  try {
    const result = await cloneProject({ user, app, mode, name });
    return NextResponse.json({
      ok: true,
      mode,
      name,
      projectUrl: result.projectUrl,
      build: result.build ?? null,
      demo: Boolean(result.demo),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Duddy could not copy the project. Try again in a moment." }, { status: 502 });
  }
}
