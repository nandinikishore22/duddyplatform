import Link from "next/link";
import { BadgeCheck, Crown, MapPin, Star } from "lucide-react";
import { DevAvatar } from "./AppIcon";

export function PremiumTag() {
  return (
    <span className="bg-gold-soft text-gold inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase">
      <Crown size={11} aria-hidden="true" />
      Premium
    </span>
  );
}

export function VerifiedMark() {
  return (
    <span className="text-accent inline-flex" title="Verified by Duddy">
      <BadgeCheck size={16} aria-hidden="true" />
      <span className="sr-only">Verified by Duddy</span>
    </span>
  );
}

export function DeveloperCard({ developer, className = "" }) {
  return (
    <Link
      href={`/developers/${developer.slug}`}
      className={`card card-link flex flex-col gap-4 p-5 ${
        developer.premium ? "border-gold/40" : ""
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <DevAvatar developer={developer} size={52} />
        {developer.premium && <PremiumTag />}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <h3 className="text-ink truncate text-[16px] font-semibold">{developer.name}</h3>
          {developer.verified && <VerifiedMark />}
        </div>
        <p className="text-muted truncate text-[13px]">{developer.kind}</p>
        <p className="text-muted mt-0.5 flex items-center gap-1 text-[13px]">
          <MapPin size={12} className="shrink-0" aria-hidden="true" />
          <span className="truncate">{developer.location}</span>
        </p>
      </div>
      <p className="text-ink-2 line-clamp-2 min-h-10 text-sm leading-5">{developer.headline}</p>
      <dl className="border-line grid grid-cols-3 gap-2 border-t pt-4 text-center">
        <div>
          <dt className="text-muted text-[12px]">Apps</dt>
          <dd className="text-ink text-sm font-semibold">{developer.appCount}</dd>
        </div>
        <div>
          <dt className="text-muted text-[12px]">Projects</dt>
          <dd className="text-ink text-sm font-semibold">{developer.projectsDelivered}</dd>
        </div>
        <div>
          <dt className="text-muted text-[12px]">Rating</dt>
          <dd className="text-ink inline-flex items-center gap-1 text-sm font-semibold">
            <Star size={12} className="fill-gold text-gold" aria-hidden="true" />
            {developer.rating?.toFixed(1) ?? "-"}
          </dd>
        </div>
      </dl>
      <p className={`text-[13px] font-medium ${developer.available ? "text-success" : "text-muted"}`}>
        {developer.available ? "Available for new projects" : "Fully booked right now"}
      </p>
    </Link>
  );
}
