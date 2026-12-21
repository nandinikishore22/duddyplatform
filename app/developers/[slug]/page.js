import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Clock, MapPin } from "lucide-react";
import { ActionsProvider, ContactButton, SignInNote } from "@/components/AppActions";
import { AppCard } from "@/components/AppCard";
import { DevAvatar } from "@/components/AppIcon";
import { PremiumTag, VerifiedMark } from "@/components/DeveloperCard";
import { getDeveloper, getDevelopers } from "@/lib/marketplace";

export function generateStaticParams() {
  return getDevelopers().map((developer) => ({ slug: developer.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const developer = getDeveloper(slug);
  if (!developer) return { title: "Developer not found" };
  return { title: developer.name, description: developer.headline };
}

export default function DeveloperPage({ params }) {
  return (
    <Suspense fallback={<div className="container-page text-muted py-24 text-center">Loading developer…</div>}>
      <DeveloperProfile params={params} />
    </Suspense>
  );
}

async function DeveloperProfile({ params }) {
  const { slug } = await params;
  const developer = getDeveloper(slug);
  if (!developer) notFound();

  const stats = [
    [developer.appCount, "Public apps"],
    [developer.projectsDelivered, "Client projects"],
    [developer.rating ? developer.rating.toFixed(1) : "-", "Average app rating"],
    [`Since ${developer.memberSince}`, "On Duddy"],
  ];

  return (
    <ActionsProvider developer={developer}>
      <div className="container-page pt-6">
        <nav aria-label="Breadcrumb" className="text-muted flex items-center gap-1 text-[13px]">
          <Link href="/developers" className="hover:text-ink">
            Developers
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span className="text-ink-2 truncate">{developer.name}</span>
        </nav>

        <header className={`card mt-6 p-6 sm:p-8 ${developer.premium ? "border-gold/40" : ""}`}>
          <div className="flex flex-col gap-6 md:flex-row md:items-start">
            <DevAvatar developer={developer} size={88} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-ink text-3xl font-bold tracking-tight">{developer.name}</h1>
                {developer.verified && <VerifiedMark />}
                {developer.premium && <PremiumTag />}
              </div>
              <p className="text-ink-2 mt-1 text-[17px]">{developer.headline}</p>
              <ul className="text-muted mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
                <li>{developer.kind}</li>
                <li className="flex items-center gap-1.5">
                  <MapPin size={14} aria-hidden="true" />
                  {developer.location}
                </li>
                <li className="flex items-center gap-1.5">
                  <Clock size={14} aria-hidden="true" />
                  {developer.responseTime}
                </li>
              </ul>
            </div>
            <div className="flex shrink-0 flex-col gap-2 md:w-56">
              <ContactButton className="btn btn-primary btn-lg w-full" />
              <SignInNote className="justify-center" />
              <p className={`text-center text-[13px] font-medium ${developer.available ? "text-success" : "text-muted"}`}>
                {developer.available ? "Available for new projects" : "Fully booked right now"}
              </p>
            </div>
          </div>
          <dl className="border-line mt-7 grid grid-cols-2 gap-4 border-t pt-6 md:grid-cols-4">
            {stats.map(([value, label]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-muted text-[13px]">{label}</dt>
                <dd className="text-ink text-2xl font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        </header>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_320px]">
          <section>
            <h2 className="text-ink mb-4 text-xl font-bold tracking-tight">Apps by {developer.name}</h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {developer.apps.map((app) => (
                <li key={app.slug}>
                  <AppCard app={app} />
                </li>
              ))}
            </ul>
          </section>
          <aside className="flex flex-col gap-6">
            <section className="card p-5">
              <h2 className="text-ink mb-2 font-semibold">About</h2>
              <p className="text-ink-2 text-sm leading-relaxed">{developer.bio}</p>
            </section>
            <section className="card p-5">
              <h2 className="text-ink mb-3 font-semibold">Works with</h2>
              <ul className="flex flex-wrap gap-2">
                {developer.skills.map((skill) => (
                  <li key={skill} className="chip">
                    {skill}
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </ActionsProvider>
  );
}
