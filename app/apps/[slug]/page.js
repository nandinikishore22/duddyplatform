import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Blocks, CalendarDays, Check, ChevronRight, LayoutGrid, Plug, Smartphone, Star } from "lucide-react";
import { ActionOptions, ActionsProvider, ContactButton, SignInNote } from "@/components/AppActions";
import { AppRow } from "@/components/AppCard";
import { AppIcon, DevAvatar } from "@/components/AppIcon";
import { Carousel } from "@/components/Carousel";
import { PremiumTag, VerifiedMark } from "@/components/DeveloperCard";
import { ExpandableText } from "@/components/ExpandableText";
import { NamedIcon } from "@/components/icons";
import { Reviews } from "@/components/Reviews";
import { ScreenMock, screenLabel } from "@/components/ScreenMock";
import { compact, shortDate } from "@/lib/format";
import { getApp, getApps, getSimilarApps } from "@/lib/marketplace";

export function generateStaticParams() {
  return getApps().map((app) => ({ slug: app.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const app = getApp(slug);
  if (!app) return { title: "App not found" };
  return { title: `${app.name} | ${app.tagline}`, description: app.description[0] };
}

export default function AppPage({ params }) {
  return (
    <Suspense fallback={<div className="container-page text-muted py-24 text-center">Loading app…</div>}>
      <AppDetail params={params} />
    </Suspense>
  );
}

function Fact({ icon: Icon, children }) {
  return (
    <li className="border-line bg-bg/50 text-ink-2 inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium whitespace-nowrap">
      {Icon && <Icon size={14} className="text-accent" aria-hidden="true" />}
      {children}
    </li>
  );
}

function Block({ title, children, id }) {
  return (
    <section id={id} className="border-line border-t py-9">
      <h2 className="text-ink mb-5 text-[22px] font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

async function AppDetail({ params }) {
  const { slug } = await params;
  const app = getApp(slug);
  if (!app) notFound();

  const { developer } = app;
  const similar = getSimilarApps(app);
  const info = [
    ["Version", app.version],
    ["Updated", shortDate(app.updatedAt)],
    ["Published", shortDate(app.publishedAt)],
    ["Build size", app.size],
    ["Platforms", "Android, iOS"],
    ["Category", app.category.name],
    ["Availability", app.allowClone ? "Open to copy" : "Showcase"],
  ];

  return (
    <ActionsProvider app={app} developer={developer}>
      <div className="container-page pt-6">
        <nav aria-label="Breadcrumb" className="text-muted flex items-center gap-1 text-[13px]">
          <Link href="/apps" className="hover:text-ink">
            Apps
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          <Link href={`/apps?category=${app.category.slug}`} className="hover:text-ink">
            {app.category.name}
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span className="text-ink-2 truncate">{app.name}</span>
        </nav>

        {/* Each app gets a banner tinted with its own colours. */}
        <header
          className="border-line relative mt-5 overflow-hidden rounded-[24px] border p-6 sm:p-8 lg:p-10"
          style={{
            background: `radial-gradient(90% 140% at 0% 0%, ${app.colors[0]}40, transparent 60%), radial-gradient(70% 120% at 100% 100%, ${app.colors[1]}33, transparent 65%), var(--surface)`,
          }}
        >
          <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0">
              <div className="flex items-start gap-4 sm:gap-6">
                <span className="hidden shrink-0 sm:block">
                  <AppIcon app={app} size={112} className="shadow-card" />
                </span>
                <span className="shrink-0 sm:hidden">
                  <AppIcon app={app} size={72} />
                </span>
                <div className="min-w-0">
                  <p className="text-accent flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] font-semibold tracking-[0.12em] uppercase">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <NamedIcon name={app.category.icon} size={13} />
                      {app.category.name}
                    </span>
                    {app.sponsored && <span className="text-muted whitespace-nowrap">Sponsored</span>}
                  </p>
                  <h1 className="text-ink mt-1 text-3xl font-bold tracking-tight sm:text-[44px] sm:leading-[1.05]">{app.name}</h1>
                  <p className="mt-2 flex items-center gap-1.5 text-[15px]">
                    <span className="text-muted">by</span>
                    <Link href={`/developers/${developer.slug}`} className="text-accent font-semibold hover:underline">
                      {developer.name}
                    </Link>
                    {developer.verified && <VerifiedMark />}
                  </p>
                </div>
              </div>

              <p className="text-ink mt-6 max-w-xl text-xl leading-snug font-medium">{app.tagline}</p>

              <ul className="mt-6 flex flex-wrap gap-2">
                <Fact icon={Star}>
                  {app.rating.toFixed(1)} <span className="text-muted">({compact(app.ratingCount)} ratings)</span>
                </Fact>
                <Fact icon={Smartphone}>Native Android &amp; iOS</Fact>
                <Fact icon={LayoutGrid}>{app.screenCount} screens</Fact>
                <Fact icon={CalendarDays}>Updated {shortDate(app.updatedAt)}</Fact>
              </ul>
            </div>

            <aside className="border-line bg-bg/70 rounded-2xl border p-4 backdrop-blur" aria-label="What you can do">
              <h2 className="text-ink mb-3 px-1 text-sm font-semibold">
                {app.allowClone ? "Three ways to use this app" : "Interested in this app?"}
              </h2>
              <ActionOptions />
              <SignInNote className="mt-3 justify-center" />
              {!app.allowClone && (
                <p className="text-muted mt-3 px-1 text-[13px] leading-relaxed">
                  The developer shares this one as a showcase of their work, so the project itself isn&apos;t available to copy.
                </p>
              )}
            </aside>
          </div>
        </header>

        <div className="mt-8">
          <Carousel label={`${app.name} screenshots`} className="gap-4">
            {app.screens.map((variant) => (
              <figure
                key={variant}
                className="flex min-w-[244px] flex-1 flex-col items-center gap-2 rounded-[20px] px-6 pt-6 pb-3"
                style={{ background: `linear-gradient(160deg, ${app.colors[0]}2e, ${app.colors[1]}4d)` }}
              >
                <ScreenMock app={app} variant={variant} width={212} />
                <figcaption className="text-ink-2 text-[13px] font-medium">{screenLabel(variant)}</figcaption>
              </figure>
            ))}
          </Carousel>
          <p className="text-muted mt-2 text-[12px]">Illustrative previews. Real listings show screenshots from the Duddy project.</p>
        </div>

        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 [&>section:first-child]:border-t-0 [&>section:first-child]:pt-0 [&>section:last-child]:pb-0">
            <Block title="Overview">
              <ExpandableText paragraphs={app.description} />
            </Block>

            <Block title="Key features">
              <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
                {app.features.map(([title, detail]) => (
                  <li key={title} className="flex gap-3">
                    <span className="bg-accent-soft text-accent mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                      <Check size={14} aria-hidden="true" />
                    </span>
                    <span>
                      <span className="text-ink block text-[15px] font-semibold">{title}</span>
                      <span className="text-ink-2 block text-sm leading-relaxed">{detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Block>

            <Block title="Made for">
              <ul className="grid gap-3 sm:grid-cols-3">
                {app.idealFor.map((item) => (
                  <li key={item} className="card text-ink px-4 py-3.5 text-[15px] font-medium">
                    {item}
                  </li>
                ))}
              </ul>
              <ul className="mt-4 flex flex-wrap gap-2">
                {app.tags.map((tag) => (
                  <li key={tag} className="chip">
                    {tag}
                  </li>
                ))}
              </ul>
            </Block>

            <Block title="What's new">
              <p className="text-muted text-[13px]">
                Version {app.version} · {shortDate(app.updatedAt)}
              </p>
              <p className="text-ink-2 mt-2 text-[16px] leading-relaxed">{app.whatsNew}</p>
            </Block>
          </div>

          <aside className="flex flex-col gap-6">
            <section className={`card p-5 ${developer.premium ? "border-gold/40" : ""}`} aria-label="Developer">
              <p className="eyebrow mb-3">The developer</p>
              <div className="flex items-start gap-3">
                <DevAvatar developer={developer} size={52} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <Link href={`/developers/${developer.slug}`} className="text-ink truncate font-semibold hover:underline">
                      {developer.name}
                    </Link>
                    {developer.verified && <VerifiedMark />}
                  </div>
                  <p className="text-muted text-[13px]">{developer.kind}</p>
                  <p className="text-muted text-[13px]">{developer.location}</p>
                </div>
              </div>
              {developer.premium && (
                <div className="mt-3">
                  <PremiumTag />
                </div>
              )}
              <p className="text-ink-2 mt-4 text-sm leading-relaxed">{developer.bio}</p>
              <p className={`mt-3 text-[13px] font-medium ${developer.available ? "text-success" : "text-muted"}`}>
                {developer.available ? "Available for new projects" : "Fully booked right now"} · {developer.responseTime}
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <ContactButton className="btn btn-outline w-full" />
                <Link href={`/developers/${developer.slug}`} className="btn btn-ghost w-full">
                  View profile
                </Link>
              </div>
            </section>

            <section className="card p-5" aria-label="App information">
              <h2 className="text-ink mb-3 font-semibold">App information</h2>
              <dl className="space-y-2.5 text-sm">
                {info.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4">
                    <dt className="text-muted">{label}</dt>
                    <dd className="text-ink-2 text-right font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section aria-label="Similar apps">
              <h2 className="text-ink mb-2 font-semibold">You might also like</h2>
              <ul>
                {similar.map((other) => (
                  <li key={other.slug}>
                    <AppRow app={other} />
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>

        {/* Full-width sections, so nothing sits beside an empty column. */}
        <div className="mt-10">
          <Block title="Under the hood">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
              <div className="grid grid-cols-3 gap-3">
                <div className="card p-4 sm:p-5">
                  <LayoutGrid size={18} className="text-accent" aria-hidden="true" />
                  <p className="text-ink mt-3 text-2xl font-bold sm:text-3xl">{app.screenCount}</p>
                  <p className="text-muted text-[13px]">Screens</p>
                </div>
                <div className="card p-4 sm:p-5">
                  <Blocks size={18} className="text-accent" aria-hidden="true" />
                  <p className="text-ink mt-3 text-2xl font-bold sm:text-3xl">{app.logicBlocks}</p>
                  <p className="text-muted text-[13px]">Logic blocks</p>
                </div>
                <div className="card p-4 sm:p-5">
                  <Plug size={18} className="text-accent" aria-hidden="true" />
                  <p className="text-ink mt-3 text-2xl font-bold sm:text-3xl">{app.integrations.length}</p>
                  <p className="text-muted text-[13px]">Integrations</p>
                </div>
              </div>
              <div>
                <h3 className="text-ink text-sm font-semibold">Built with</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {app.integrations.map((item) => (
                    <li key={item} className="chip bg-surface">
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="text-muted mt-4 text-sm leading-relaxed">
                  Built on Duddy and compiled to native Android and iOS apps.
                  {app.allowClone && " If you take a copy, you connect your own accounts for the services above; the developer's keys and data stay with them."}
                </p>
              </div>
            </div>
          </Block>

          <Block title="What people say" id="reviews">
            <Reviews app={app} />
          </Block>
        </div>
      </div>
    </ActionsProvider>
  );
}
