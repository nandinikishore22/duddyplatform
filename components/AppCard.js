import Link from "next/link";
import { Star } from "lucide-react";
import { AppIcon } from "./AppIcon";
import { ScreenMock } from "./ScreenMock";
import { compact } from "@/lib/format";

export function Rating({ value, count, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1 text-[13px] ${className}`}>
      <Star size={13} className="fill-gold text-gold" aria-hidden="true" />
      <span className="text-ink font-semibold">{value.toFixed(1)}</span>
      {count != null && <span className="text-muted">({compact(count)})</span>}
      <span className="sr-only">out of 5</span>
    </span>
  );
}

// Card with a screenshot preview, used in shelves and the browse grid.
export function AppCard({ app, className = "" }) {
  return (
    <Link href={`/apps/${app.slug}`} className={`card card-link group flex flex-col overflow-hidden ${className}`}>
      <div
        className="relative flex h-44 items-start justify-center gap-3 overflow-hidden px-4 pt-6"
        style={{ background: `linear-gradient(150deg, ${app.colors[0]}3d, ${app.colors[1]}66)` }}
      >
        {app.screens.slice(0, 2).map((variant, index) => (
          <ScreenMock
            key={variant}
            app={app}
            variant={variant}
            width={116}
            className={`transition-transform duration-300 group-hover:-translate-y-2 ${index === 1 ? "mt-4" : ""}`}
          />
        ))}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center gap-3">
          <AppIcon app={app} size={44} />
          <div className="min-w-0 flex-1">
            <h3 className="text-ink truncate text-[16px] font-semibold">{app.name}</h3>
            <p className="text-muted truncate text-[13px]">{app.developer.name}</p>
          </div>
        </div>
        <p className="text-ink-2 line-clamp-2 min-h-10 text-[13px] leading-5">{app.tagline}</p>
        <div className="border-line mt-auto flex items-center justify-between gap-2 border-t pt-3">
          <span className="text-muted truncate text-[12px] font-medium">{app.category.name}</span>
          <Rating value={app.rating} count={app.ratingCount} />
        </div>
      </div>
    </Link>
  );
}

// Compact row: icon, name, meta. Used in charts and sidebars.
export function AppRow({ app, rank }) {
  return (
    <Link href={`/apps/${app.slug}`} className="hover:bg-surface-2 -mx-2 flex items-center gap-3 rounded-xl p-2 transition-colors">
      {rank != null && <span className="text-muted w-5 text-center text-sm font-semibold tabular-nums">{rank}</span>}
      <AppIcon app={app} size={48} />
      <span className="min-w-0 flex-1">
        <span className="text-ink block truncate text-[15px] font-semibold">{app.name}</span>
        <span className="text-muted block truncate text-[13px]">{app.tagline}</span>
        <span className="mt-0.5 flex items-center gap-2">
          <Rating value={app.rating} />
          <span className="text-muted truncate text-[12px]">{app.category.name}</span>
        </span>
      </span>
    </Link>
  );
}
