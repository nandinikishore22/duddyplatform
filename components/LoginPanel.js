"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { safeNext } from "@/lib/format";
import { duddySignupUrl } from "@/lib/links";

const errors = {
  not_configured: "Duddy sign-in is not set up on this site yet.",
  state: "That sign-in attempt expired. Please try again.",
  exchange: "Duddy could not confirm your account. Please try again.",
};

export function LoginPanel({ demo }) {
  const params = useSearchParams();
  const { user, loading } = useAuth();
  const next = safeNext(params.get("next"));
  const error = errors[params.get("error")];

  if (!loading && user) {
    return (
      <div className="text-center">
        <span className="bg-accent-soft text-success mx-auto flex h-12 w-12 items-center justify-center rounded-full">
          <Check size={24} aria-hidden="true" />
        </span>
        <h1 className="text-ink mt-4 text-2xl font-bold tracking-tight">You&apos;re signed in</h1>
        <p className="text-muted mt-1 text-sm">Signed in as {user.email}.</p>
        <Link href={next} className="btn btn-primary btn-lg mt-6 w-full">
          Continue
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-ink text-2xl font-bold tracking-tight">Sign in with your Duddy account</h1>
      <p className="text-ink-2 mt-2 text-[15px] leading-relaxed">
        The marketplace uses your Duddy account, so developers know who is writing to them and any app you take lands in
        your own workspace.
      </p>

      {error && (
        <p role="alert" className="text-danger border-line mt-5 rounded-lg border px-3 py-2 text-sm">
          {error}
        </p>
      )}

      {/* A plain link on purpose: sign-in is a full-page redirect through /api/auth/login. */}
      <a href={`/api/auth/login?next=${encodeURIComponent(next)}`} className="btn btn-primary btn-lg mt-6 w-full">
        <Image src="/duddy-icon.png" alt="" width={24} height={24} className="h-6 w-6 rounded-md" />
        Continue with Duddy
      </a>

      {demo && (
        <p className="border-line bg-gold-soft text-gold mt-4 rounded-lg border px-3 py-2 text-[13px] leading-relaxed">
          Demo mode: Duddy sign-in isn&apos;t connected yet, so this button signs you in as a sample user.
        </p>
      )}

      <ul className="text-ink-2 mt-6 space-y-2 text-sm">
        {["Message any developer", "Get an app as an Android APK", "Make an app your own in Duddy"].map((item) => (
          <li key={item} className="flex items-center gap-2">
            <Check size={15} className="text-success shrink-0" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>

      <p className="text-muted border-line mt-6 border-t pt-5 text-sm">
        New to Duddy?{" "}
        <a href={duddySignupUrl} target="_blank" rel="noreferrer" className="text-accent font-semibold hover:underline">
          Sign up on Duddy
        </a>
      </p>
    </div>
  );
}
