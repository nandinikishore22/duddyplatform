import { NextResponse } from "next/server";
import { sendDeveloperMessage } from "@/lib/duddy";
import { getApp, getDeveloper } from "@/lib/marketplace";
import { getSessionUser } from "@/lib/session";

const topics = ["customise", "hire", "question", "other"];

// Sends a message to a developer. Signed-in Duddy users only.
export async function POST(request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in with Duddy to contact developers." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  const topic = topics.includes(body?.topic) ? body.topic : "other";

  const app = body?.app ? getApp(body.app) : null;
  const developer = app?.developer ?? (body?.developer ? getDeveloper(body.developer) : null);
  if (!developer) return NextResponse.json({ error: "That developer could not be found." }, { status: 404 });
  if (message.length < 20) {
    return NextResponse.json({ error: "Please write at least a couple of sentences." }, { status: 400 });
  }
  if (message.length > 2000) {
    return NextResponse.json({ error: "Please keep your message under 2,000 characters." }, { status: 400 });
  }

  try {
    const result = await sendDeveloperMessage({
      user,
      app: app ?? { slug: null, developer },
      topic,
      message,
    });
    return NextResponse.json({ ok: true, id: result.id, demo: Boolean(result.demo) });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Duddy could not deliver the message. Try again in a moment." }, { status: 502 });
  }
}
