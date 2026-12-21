import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AppIcon } from "../AppIcon";
import { Rating } from "../AppCard";
import { Carousel } from "../Carousel";
import { ScreenMock } from "../ScreenMock";

// Paid placements at the top of the home page. Always labelled as sponsored.
export function Spotlight({ apps }) {
  return (
    <Carousel label="Sponsored apps" arrows="corner" className="gap-4">
      {apps.map((app) => (
        <article
          key={app.slug}
          className="border-line relative flex w-full flex-col overflow-hidden rounded-[20px] border md:min-h-[340px] md:flex-row"
          style={{ background: `linear-gradient(120deg, ${app.colors[1]}55, ${app.colors[0]}26 55%, transparent), var(--surface)` }}
        >
          <div className="flex flex-1 flex-col justify-center gap-4 p-6 sm:p-8 md:max-w-[52%] md:p-10">
            <p className="text-ink-2 text-[11px] font-semibold tracking-[0.14em] uppercase">Sponsored · Spotlight</p>
            <div className="flex items-center gap-4">
              <AppIcon app={app} size={64} />
              <div className="min-w-0">
                <h3 className="text-ink text-2xl font-bold tracking-tight sm:text-[28px]">{app.name}</h3>
                <p className="text-ink-2 text-sm">
                  by{" "}
                  <Link href={`/developers/${app.developer.slug}`} className="text-accent font-medium hover:underline">
                    {app.developer.name}
                  </Link>
                </p>
              </div>
            </div>
            <div className="max-w-md">
              <p className="text-ink text-[17px] font-semibold">{app.tagline}</p>
              <p className="text-ink-2 mt-1.5 line-clamp-2 text-[15px] leading-relaxed">{app.description[0]}</p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Rating value={app.rating} count={app.ratingCount} />
              <span className="text-muted text-[13px]">{app.category.name}</span>
              <span className="text-muted text-[13px]">Android &amp; iOS</span>
            </div>
            <div>
              <Link href={`/apps/${app.slug}`} className="btn btn-primary">
                View app
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="flex flex-1 items-start justify-center gap-4 overflow-hidden px-6 md:items-end md:justify-end md:pt-10 md:pr-12">
            {app.screens.slice(0, 3).map((variant, index) => (
              <ScreenMock
                key={variant}
                app={app}
                variant={variant}
                width={168}
                className={`-mb-16 md:-mb-10 ${index === 1 ? "md:-translate-y-6" : ""} ${index === 2 ? "hidden lg:block" : ""}`}
              />
            ))}
          </div>
        </article>
      ))}
    </Carousel>
  );
}
