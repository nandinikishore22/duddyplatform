"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ExternalLink, LogOut, Moon, Search, Shapes, Smartphone, Sun } from "lucide-react";
import { loginHref, useAuth } from "./AuthProvider";
import { initials } from "@/lib/format";

const nav = [
  { href: "/apps", label: "Apps" },
  { href: "/developers", label: "Developers" },
  { href: "/publish", label: "Publish your app" },
];

// these open from the Tools menu
const tools = [
  { href: "/icon-maker", label: "Icon maker", text: "App icons in every size you need", icon: Shapes },
  { href: "/screenshot-maker", label: "Screenshot maker", text: "Store screenshots with a phone and a title", icon: Smartphone },
];

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Duddy Marketplace home">
      <Image src="/duddy-icon.png" alt="" width={32} height={32} className="border-line h-8 w-8 rounded-lg border" />
      <span className="text-ink text-[17px] font-bold tracking-tight">duddy</span>
      <span className="border-line text-accent rounded-md border px-1.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase">
        Marketplace
      </span>
    </Link>
  );
}

function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem("dm-theme", next);
    } catch {}
  }
  return (
    <button
      type="button"
      onClick={toggle}
      className="text-muted hover:bg-surface-2 hover:text-ink flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg"
      aria-label="Switch between light and dark theme"
    >
      <Sun size={18} className="only-dark" aria-hidden="true" />
      <Moon size={18} className="only-light" aria-hidden="true" />
    </button>
  );
}

function UserMenu() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  if (loading) return <span className="bg-surface-2 h-10 w-20 animate-pulse rounded-lg" aria-hidden="true" />;

  if (!user) {
    return (
      <Link
        href="/login"
        onClick={(event) => {
          event.preventDefault();
          router.push(loginHref());
        }}
        className="btn btn-primary"
      >
        Sign in
      </Link>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Account menu for ${user.name}`}
        className="bg-accent-soft text-accent flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-sm font-bold"
      >
        {initials(user.name)}
      </button>
      {open && (
        <>
          <button type="button" className="fixed inset-0 z-40 cursor-default" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div role="menu" className="card shadow-card absolute right-0 z-50 mt-2 w-64 p-2">
            <div className="border-line border-b px-3 py-2">
              <p className="text-ink truncate text-sm font-semibold">{user.name}</p>
              <p className="text-muted truncate text-[13px]">{user.email}</p>
              {user.demo && <p className="text-gold mt-1 text-[12px] font-medium">Demo account</p>}
            </div>
            <a
              role="menuitem"
              href="https://app.duddy.io/project/apps"
              target="_blank"
              rel="noreferrer"
              className="text-ink-2 hover:bg-surface-2 mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm"
            >
              <ExternalLink size={15} aria-hidden="true" />
              My Duddy projects
            </a>
            <button
              role="menuitem"
              type="button"
              onClick={async () => {
                setOpen(false);
                await signOut();
              }}
              className="text-ink-2 hover:bg-surface-2 flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm"
            >
              <LogOut size={15} aria-hidden="true" />
              Sign out
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function ToolsButton({ open, onToggle, className }) {
  return (
    <button type="button" data-tools onClick={onToggle} aria-expanded={open} aria-haspopup="menu" className={`${className} flex cursor-pointer items-center gap-1`}>
      Tools
      <ChevronDown size={15} className={open ? "rotate-180 transition-transform" : "transition-transform"} aria-hidden="true" />
    </button>
  );
}

function ToolLinks({ onPick }) {
  return tools.map((tool) => {
    const Icon = tool.icon;
    return (
      <Link key={tool.href} role="menuitem" href={tool.href} onClick={onPick} className="hover:bg-surface-2 flex items-center gap-3 rounded-lg px-3 py-2.5">
        <span className="bg-accent-soft text-accent flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
          <Icon size={17} aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="text-ink block text-sm font-semibold">{tool.label}</span>
          <span className="text-muted block text-[12.5px]">{tool.text}</span>
        </span>
      </Link>
    );
  });
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  // close the tools menu on a click anywhere else or on escape
  useEffect(() => {
    if (!open) return;
    const away = (event) => {
      if (!event.target.closest("[data-tools]")) setOpen(false);
    };
    const escape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <header className="border-line bg-bg/90 sticky top-0 z-30 border-b backdrop-blur">
      <div className="container-page flex h-16 items-center gap-4">
        <Logo />
        <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Main">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="text-ink-2 hover:bg-surface-2 hover:text-ink rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap">
              {item.label}
            </Link>
          ))}
          <div className="relative">
            <ToolsButton open={open} onToggle={() => setOpen(!open)} className="text-ink-2 hover:bg-surface-2 hover:text-ink rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap" />
            {open && (
              <div data-tools role="menu" className="card shadow-card absolute left-0 z-50 mt-2 w-80 p-2">
                <ToolLinks onPick={() => setOpen(false)} />
              </div>
            )}
          </div>
        </nav>
        <form action="/apps" role="search" className="relative ml-auto hidden w-full max-w-xs md:block">
          <Search size={16} className="text-muted pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" aria-hidden="true" />
          <input type="search" name="q" placeholder="Search apps" aria-label="Search apps" className="field h-10 pl-9" />
        </form>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
      <nav className="container-page flex gap-1 overflow-x-auto pb-2 lg:hidden" aria-label="Main (compact)">
        {nav.map((item) => (
          <Link key={item.href} href={item.href} className="text-ink-2 hover:bg-surface-2 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap">
            {item.label}
          </Link>
        ))}
        <ToolsButton open={open} onToggle={() => setOpen(!open)} className="text-ink-2 hover:bg-surface-2 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap" />
      </nav>
      {open && (
        <div data-tools role="menu" className="card shadow-card absolute top-full right-4 left-4 z-50 p-2 sm:right-auto sm:left-6 sm:w-80 lg:hidden">
          <ToolLinks onPick={() => setOpen(false)} />
        </div>
      )}
    </header>
  );
}
