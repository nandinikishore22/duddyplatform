import Link from "next/link";
import { ArrowRight, Compass, MessageSquare, Rocket, Route, Search, Sparkles, Star } from "lucide-react";
import { AppCard } from "@/components/AppCard";
import { AppIcon } from "@/components/AppIcon";
import { Carousel } from "@/components/Carousel";
import { DeveloperCard } from "@/components/DeveloperCard";
import { NamedIcon } from "@/components/icons";
import { ScreenMock } from "@/components/ScreenMock";
import { Section } from "@/components/Section";
import { Spotlight } from "@/components/home/Spotlight";
import { TopCharts } from "@/components/home/TopCharts";
import {
  getApps,
  getCategories,
  getCharts,
  getCloneableApps,
  getDevelopers,
  getNewestApps,
  getPremiumDevelopers,
  getSponsoredApps,
} from "@/lib/marketplace";
import { duddySignupUrl } from "@/lib/links";

const steps = [
  {
    icon: Compass,
    title: "Discover",
    text: "Browse real apps with their screens, features and reviews from people who have used them.",
  },
  {
    icon: Route,
    title: "Choose your route",
    text: "Use an app as it is, shape a copy into your own, or ask its developer to build exactly what you need.",
  },
  {
    icon: Rocket,
    title: "Launch",
    text: "Everything here is built on Duddy, so it ships as a native Android and iOS app, not a website in a wrapper.",
  },
];

// Three phone previews and a few floating icons beside the headline (wide screens only).
function HeroCollage({ apps }) {
  const [first, second, third] = apps;
  return (
    <div className="relative hidden h-[420px] lg:block" aria-hidden="true">
      <div
        className="absolute inset-x-6 top-10 bottom-0 rounded-[40px] blur-3xl"
        style={{ background: `linear-gradient(135deg, ${first.colors[0]}55, ${second.colors[0]}44, ${third.colors[0]}55)` }}
      />
      <div className="absolute top-12 left-2 -rotate-6">
        <ScreenMock app={first} variant={first.screens[0]} width={168} />
      </div>
      <div className="absolute top-0 left-1/2 z-10 -translate-x-1/2">
        <ScreenMock app={second} variant={second.screens[0]} width={190} />
      </div>
      <div className="absolute top-14 right-2 rotate-6">
        <ScreenMock app={third} variant={third.screens[0]} width={168} />
      </div>
      <AppIcon app={first} size={56} className="shadow-card absolute top-2 left-10 z-20 -rotate-6" />
      <AppIcon app={third} size={52} className="shadow-card absolute right-12 bottom-6 z-20 rotate-6" />
      <div className="card shadow-card absolute bottom-4 left-0 z-20 flex items-center gap-2 px-3 py-2">
        <Star size={14} className="fill-gold text-gold" />
        <span className="text-ink text-sm font-semibold">{second.rating.toFixed(1)}</span>
        <span className="text-muted text-[13px]">{second.name}</span>
      </div>
    </div>
  );
}

export default function HomePage() {
  const categories = getCategories();
  const appCount = getApps().length;
  const developerCount = getDevelopers().length;
  const sponsored = getSponsoredApps();
  const facts = [
    [appCount, "apps"],
    [developerCount, "developers"],
    [categories.length, "categories"],
  ];

  return (
    <>
      <section className="container-page grid items-center gap-10 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="min-w-0">
          <p className="border-line bg-surface text-ink-2 inline-flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-[13px] font-medium">
            <span className="bg-primary rounded-full px-2 py-0.5 text-[11px] font-semibold tracking-wide text-white uppercase">New</span>
            The home for apps built on Duddy
          </p>
          <h1 className="text-ink mt-5 text-[40px] leading-[1.05] font-bold tracking-tight sm:text-[56px]">
            Real apps.
            <br />
            <span className="text-accent">And the people who build them.</span>
          </h1>
          <p className="text-ink-2 mt-5 max-w-xl text-[17px] leading-relaxed">
            Explore native Android and iOS apps made by Duddy developers. Find one that fits your idea, see how it works, and
            get in touch with the person behind it.
          </p>
          <form action="/apps" role="search" className="relative mt-7 max-w-xl">
            <Search size={18} className="text-muted pointer-events-none absolute top-1/2 left-4 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              name="q"
              placeholder="Search apps, e.g. booking, quiz, delivery"
              aria-label="Search apps"
              className="field shadow-card h-14 rounded-2xl pr-28 pl-11 text-[15px]"
            />
            <button type="submit" className="btn btn-primary absolute top-1/2 right-2 -translate-y-1/2">
              Search
            </button>
          </form>
          <dl className="mt-7 flex flex-wrap gap-x-8 gap-y-4">
            {facts.map(([value, label]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-muted text-[13px]">{label}</dt>
                <dd className="text-ink text-2xl font-bold tabular-nums">{value}</dd>
              </div>
            ))}
            <div className="flex flex-col-reverse">
              <dt className="text-muted text-[13px]">native builds</dt>
              <dd className="text-ink text-2xl font-bold">Android · iOS</dd>
            </div>
          </dl>
        </div>
        <HeroCollage apps={sponsored} />
      </section>

      <section className="container-page mt-10" aria-label="Categories">
        <div className="shelf gap-2">
          {categories.map((category) => (
            <Link key={category.slug} href={`/apps?category=${category.slug}`} className="chip bg-surface hover:bg-surface-2 h-9">
              <span style={{ color: category.color }}>
                <NamedIcon name={category.icon} size={14} />
              </span>
              {category.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page mt-8" aria-label="Sponsored spotlight">
        <Spotlight apps={sponsored} />
      </section>

      <Section
        eyebrow="Sponsored"
        title="Premium developers"
        description="Studios and independents who sponsor their place here. Message any of them about your project."
        href="/developers"
        linkLabel="All developers"
      >
        <Carousel label="Premium developers" className="lg:grid lg:grid-cols-4 lg:overflow-visible" arrowsClassName="lg:hidden">
          {getPremiumDevelopers().map((developer) => (
            <DeveloperCard key={developer.slug} developer={developer} className="w-[280px] lg:w-auto" />
          ))}
        </Carousel>
      </Section>

      <Section title="Top charts" description="What people are viewing and rating this week." href="/apps">
        <TopCharts charts={getCharts()} />
      </Section>

      <Section title="Fresh on the marketplace" description="Recently made public by their developers." href="/apps?sort=new">
        <Carousel label="New apps">
          {getNewestApps().map((app) => (
            <AppCard key={app.slug} app={app} className="w-[280px]" />
          ))}
        </Carousel>
      </Section>

      <Section title="Browse by category">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {categories.map((category) => (
            <li key={category.slug}>
              <Link href={`/apps?category=${category.slug}`} className="card card-link flex h-full flex-col gap-3 p-4">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-xl"
                  style={{ color: category.color, background: `${category.color}22` }}
                >
                  <NamedIcon name={category.icon} size={22} />
                </span>
                <span>
                  <span className="text-ink block text-[15px] font-semibold">{category.name}</span>
                  <span className="text-muted block text-[13px]">{category.blurb}</span>
                </span>
                <span className="text-muted mt-auto text-[12px]">
                  {category.count} {category.count === 1 ? "app" : "apps"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="How the marketplace works">
        <ol className="grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="card relative overflow-hidden p-6">
              <span className="text-surface-2 absolute -top-3 right-3 text-[88px] leading-none font-bold select-none" aria-hidden="true">
                {index + 1}
              </span>
              <span className="bg-accent-soft text-accent relative flex h-11 w-11 items-center justify-center rounded-xl">
                <step.icon size={22} aria-hidden="true" />
              </span>
              <h3 className="text-ink relative mt-4 text-lg font-semibold">{step.title}</h3>
              <p className="text-ink-2 relative mt-1.5 text-[15px] leading-relaxed">{step.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section
        title="Start from a working app"
        description="These developers let you take a copy of the project, to use as it is or adapt in Duddy."
        href="/apps?clone=1"
      >
        <Carousel label="Apps you can start from">
          {getCloneableApps()
            .slice(0, 8)
            .map((app) => (
              <AppCard key={app.slug} app={app} className="w-[280px]" />
            ))}
        </Carousel>
      </Section>

      <section className="container-page mt-16 grid gap-4 md:grid-cols-2">
        <div className="card p-7 sm:p-9">
          <p className="eyebrow">Looking for an app</p>
          <h2 className="text-ink mt-2 text-2xl font-bold tracking-tight">Find the right app, or the right person</h2>
          <p className="text-ink-2 mt-4 text-[15px] leading-relaxed">
            Every listing shows what the app does, how it is built and who made it. If nothing fits exactly, the developers
            here take on custom work.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/apps" className="btn btn-primary">
              Browse apps
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/developers" className="btn btn-outline">
              <MessageSquare size={16} aria-hidden="true" />
              Meet the developers
            </Link>
          </div>
        </div>
        <div
          className="card border-primary/50 p-7 sm:p-9"
          style={{ background: "linear-gradient(140deg, var(--accent-soft), transparent 70%), var(--surface)" }}
        >
          <p className="eyebrow">Built something on Duddy</p>
          <h2 className="text-ink mt-2 text-2xl font-bold tracking-tight">Put your app in front of customers</h2>
          <p className="text-ink-2 mt-4 text-[15px] leading-relaxed">
            Make a project public and it gets a listing here with your profile beside it. You decide how much to share, and
            customers can reach you directly.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/publish" className="btn btn-primary">
              How publishing works
            </Link>
            <a href={duddySignupUrl} target="_blank" rel="noreferrer" className="btn btn-outline">
              <Sparkles size={16} aria-hidden="true" />
              Start building on Duddy
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
