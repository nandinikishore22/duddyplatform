"use client";

import { Suspense, createContext, useContext, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronRight, CircleAlert, Download, ExternalLink, Lock, MessageSquare, PencilRuler, Send } from "lucide-react";
import { loginHref, useAuth } from "./AuthProvider";
import { Modal } from "./Modal";
import { duddyProjectsUrl } from "@/lib/links";

// What a visitor can do with a listing: get the app, make it their own, or talk
// to the developer. All three require a Duddy sign-in: signed-out visitors are
// sent to /login and returned here with the action reopened.

const ACTIONS = ["contact", "clone-edit", "clone-apk"];
const ActionsContext = createContext(null);

export function ActionsProvider({ app = null, developer, children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [active, setActive] = useState(null);

  function open(action) {
    if (loading) return;
    if (!user) {
      router.push(loginHref(action));
      return;
    }
    setActive(action);
  }

  const close = () => setActive(null);

  return (
    <ActionsContext.Provider value={{ app, developer, open, signedIn: Boolean(user), ready: !loading }}>
      {children}
      <Suspense fallback={null}>
        <ResumeAction onResume={setActive} />
      </Suspense>
      {active === "contact" && <ContactDialog app={app} developer={developer} user={user} onClose={close} />}
      {active === "clone-edit" && app && <CopyDialog app={app} mode="edit" onClose={close} />}
      {active === "clone-apk" && app && <CopyDialog app={app} mode="apk" onClose={close} />}
    </ActionsContext.Provider>
  );
}

// After sign-in the URL carries ?action=…; reopen that dialog once, then clean the URL.
function ResumeAction({ onResume }) {
  const { user } = useAuth();
  const router = useRouter();
  const action = useSearchParams().get("action");

  useEffect(() => {
    if (!user || !ACTIONS.includes(action)) return;
    onResume(action);
    router.replace(window.location.pathname, { scroll: false });
  }, [user, action, onResume, router]);

  return null;
}

function useActions() {
  const context = useContext(ActionsContext);
  if (!context) throw new Error("Action buttons must be inside <ActionsProvider>");
  return context;
}

export function ContactButton({ className = "btn btn-outline", label = "Contact developer" }) {
  const { open } = useActions();
  return (
    <button type="button" className={className} onClick={() => open("contact")}>
      <MessageSquare size={16} aria-hidden="true" />
      {label}
    </button>
  );
}

export function SignInNote({ className = "" }) {
  const { signedIn, ready } = useActions();
  if (!ready || signedIn) return null;
  return (
    <p className={`text-muted flex items-center gap-1.5 text-[13px] ${className}`}>
      <Lock size={13} aria-hidden="true" />
      You&apos;ll be asked to sign in with Duddy
    </p>
  );
}

function Option({ icon: Icon, title, text, primary = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
        primary
          ? "border-primary bg-primary hover:bg-primary-hover text-white"
          : "border-line hover:border-accent/60 hover:bg-surface-2"
      }`}
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${primary ? "bg-white/15" : "bg-accent-soft text-accent"}`}>
        <Icon size={18} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block text-[15px] font-semibold ${primary ? "text-white" : "text-ink"}`}>{title}</span>
        <span className={`block text-[13px] leading-snug ${primary ? "text-white/80" : "text-muted"}`}>{text}</span>
      </span>
      <ChevronRight size={16} className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${primary ? "text-white/80" : "text-muted"}`} aria-hidden="true" />
    </button>
  );
}

// The choices on an app page. Apps the developer keeps as a showcase only offer the conversation.
export function ActionOptions() {
  const { app, developer, open } = useActions();

  if (!app.allowClone) {
    return (
      <Option
        primary
        icon={MessageSquare}
        title="Talk to the developer"
        text={`Ask ${developer.name} to build a version for you`}
        onClick={() => open("contact")}
      />
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Option primary icon={Download} title="Get the app" text="Take it as it is, as an Android APK" onClick={() => open("clone-apk")} />
      <Option icon={PencilRuler} title="Make it yours" text="Open your own copy in the Duddy builder" onClick={() => open("clone-edit")} />
      <Option icon={MessageSquare} title="Talk to the developer" text={`Ask ${developer.name} for a tailored version`} onClick={() => open("contact")} />
    </div>
  );
}

async function postJson(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}

function ErrorNote({ children }) {
  return (
    <p role="alert" className="text-danger flex items-start gap-2 text-sm">
      <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}

function DemoNote({ children }) {
  return <p className="border-line bg-gold-soft text-gold mt-4 rounded-lg border px-3 py-2 text-[13px]">{children}</p>;
}

function Done({ title, children }) {
  return (
    <div className="flex flex-col items-center py-2 text-center">
      <span className="bg-accent-soft text-success flex h-12 w-12 items-center justify-center rounded-full">
        <Check size={24} aria-hidden="true" />
      </span>
      <h3 className="text-ink mt-4 text-lg font-semibold">{title}</h3>
      {children}
    </div>
  );
}

const topics = [
  { value: "customise", label: "Customise this app for me" },
  { value: "hire", label: "Build something new" },
  { value: "question", label: "Ask a question" },
];

function ContactDialog({ app, developer, user, onClose }) {
  const [topic, setTopic] = useState(app ? "customise" : "hire");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState({ state: "idle" });

  async function submit(event) {
    event.preventDefault();
    setStatus({ state: "sending" });
    try {
      const result = await postJson("/api/contact", { app: app?.slug, developer: developer.slug, topic, message });
      setStatus({ state: "sent", demo: result.demo });
    } catch (error) {
      setStatus({ state: "error", message: error.message });
    }
  }

  if (status.state === "sent") {
    return (
      <Modal title="Message sent" onClose={onClose}>
        <Done title={`Your message is on its way to ${developer.name}`}>
          <p className="text-muted mt-2 text-sm">
            {developer.responseTime}. Their reply goes to {user.email}, the email on your Duddy account.
          </p>
          {status.demo && <DemoNote>Demo mode: Duddy messaging is not connected yet, so nothing was actually delivered.</DemoNote>}
          <button type="button" className="btn btn-primary mt-5" onClick={onClose}>
            Done
          </button>
        </Done>
      </Modal>
    );
  }

  const visibleTopics = app ? topics : topics.filter((item) => item.value !== "customise");

  return (
    <Modal title={`Contact ${developer.name}`} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        {app && (
          <p className="text-muted text-sm">
            About <span className="text-ink font-medium">{app.name}</span>
          </p>
        )}
        <fieldset>
          <legend className="text-ink mb-2 text-sm font-medium">What do you need?</legend>
          <div className="flex flex-wrap gap-2">
            {visibleTopics.map((item) => (
              <label key={item.value} className={`chip cursor-pointer ${topic === item.value ? "chip-active" : ""}`}>
                <input
                  type="radio"
                  name="topic"
                  value={item.value}
                  checked={topic === item.value}
                  onChange={() => setTopic(item.value)}
                  className="sr-only"
                />
                {item.label}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex flex-col gap-2">
          <span className="text-ink text-sm font-medium">Your message</span>
          <textarea
            required
            minLength={20}
            maxLength={2000}
            rows={5}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Describe what you want built or changed, your timeline and anything the developer should know."
            className="field resize-y"
          />
        </label>
        <p className="text-muted text-[13px]">
          Sent as {user.name} ({user.email}). The developer sees your name and email so they can reply.
        </p>
        {status.state === "error" && <ErrorNote>{status.message}</ErrorNote>}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={status.state === "sending"}>
            <Send size={15} aria-hidden="true" />
            {status.state === "sending" ? "Sending…" : "Send message"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// Both "Get the app" and "Make it yours" start by copying the project into the
// user's Duddy workspace; "apk" then builds it, "edit" opens it in the builder.
function CopyDialog({ app, mode, onClose }) {
  const apk = mode === "apk";
  const [name, setName] = useState(app.name);
  const [status, setStatus] = useState({ state: "idle" });

  async function submit(event) {
    event.preventDefault();
    setStatus({ state: "working" });
    try {
      const result = await postJson("/api/clone", { app: app.slug, mode, name });
      setStatus({ state: "done", result });
    } catch (error) {
      setStatus({ state: "error", message: error.message });
    }
  }

  if (status.state === "done") {
    const { result } = status;
    return (
      <Modal title={apk ? "Build queued" : "Your copy is ready"} onClose={onClose}>
        <Done title={apk ? `“${result.name}” is building` : `“${result.name}” is in your workspace`}>
          <p className="text-muted mt-2 text-sm">
            {apk
              ? "Duddy is compiling an Android .apk from your copy. Download it from the project's builds when it finishes."
              : "Your copy is separate from the original. Change anything you like, then build it for Android or iOS."}
          </p>
          {result.demo && (
            <DemoNote>Demo mode: the Duddy project API is not connected yet, so no project was actually created.</DemoNote>
          )}
          <a href={result.projectUrl || duddyProjectsUrl} target="_blank" rel="noreferrer" className="btn btn-primary mt-5">
            {apk ? "View build in Duddy" : "Open in Duddy"}
            <ExternalLink size={15} aria-hidden="true" />
          </a>
        </Done>
      </Modal>
    );
  }

  return (
    <Modal title={apk ? `Get ${app.name} as an APK` : `Make ${app.name} yours`} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <p className="text-sm">
          {apk
            ? `Duddy puts a copy of ${app.name} in your workspace and builds an Android .apk from it, ready to install.`
            : `Duddy puts a copy of ${app.name} in your workspace and opens it in the builder, so you can change anything.`}
        </p>

        <div className="border-line rounded-xl border">
          <div className="border-line border-b px-4 py-3">
            <p className="text-ink text-sm font-semibold">Included in your copy</p>
            <ul className="text-ink-2 mt-2 space-y-1.5 text-sm">
              {[`${app.screenCount} screens`, `${app.logicBlocks} logic blocks`, "Theme, images and assets"].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check size={15} className="text-success shrink-0" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="px-4 py-3">
            <p className="text-ink text-sm font-semibold">You connect yourself</p>
            <p className="text-muted mt-1 text-sm">
              {app.integrations.join(", ")}. The developer&apos;s keys and data are never copied.
            </p>
          </div>
        </div>

        <label className="flex flex-col gap-2">
          <span className="text-ink text-sm font-medium">Project name</span>
          <input required maxLength={40} value={name} onChange={(event) => setName(event.target.value)} className="field" />
        </label>

        {apk && <p className="text-muted text-[13px]">The build counts toward your Duddy plan&apos;s build allowance.</p>}
        {status.state === "error" && <ErrorNote>{status.message}</ErrorNote>}

        <div className="flex justify-end gap-2">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={status.state === "working"}>
            {apk ? <Download size={15} aria-hidden="true" /> : <PencilRuler size={15} aria-hidden="true" />}
            {status.state === "working" ? "Setting up…" : apk ? "Build my APK" : "Open in the builder"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
