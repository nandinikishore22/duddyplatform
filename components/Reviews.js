import { Hammer, MessageSquare, PencilRuler, Quote, Smartphone, Star } from "lucide-react";
import { compact, initials, shortDate } from "@/lib/format";

// How the reviewer used the listing. Shown on every review so readers can find
// the experience closest to what they plan to do.
const usage = {
  "as-is": { label: "Used it as is", icon: Smartphone },
  customised: { label: "Customised it", icon: PencilRuler },
  hired: { label: "Hired the developer", icon: MessageSquare },
};

const segmentShades = ["var(--primary)", "var(--accent)", "var(--muted)", "var(--line)", "var(--line)"];

function Score({ value, size = "text-[13px]" }) {
  return (
    <span className={`bg-gold-soft text-gold inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${size}`}>
      <Star size={12} className="fill-gold" aria-hidden="true" />
      {value}
      <span className="sr-only">out of 5</span>
    </span>
  );
}

export function Reviews({ app }) {
  const [five, four, three, two, one] = app.ratingDist;
  const usageCounts = Object.keys(usage).map((key) => ({
    key,
    count: app.reviews.filter((review) => review.used === key).length,
  }));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
      {/* Summary on the left, the reviews themselves on the right. */}
      <div className="card p-6 md:p-7">
        <div>
          <p className="text-ink flex items-baseline gap-2">
            <span className="text-5xl font-bold tracking-tight">{app.rating.toFixed(1)}</span>
            <span className="text-muted text-sm">out of 5</span>
          </p>
          <p className="text-ink-2 mt-1 text-sm">
            Rated by {compact(app.ratingCount)} Duddy users who used this app or worked with its developer.
          </p>

          {/* One stacked bar instead of five rows: the share of each star rating. */}
          <div
            className="bg-surface-2 mt-5 flex h-3 overflow-hidden rounded-full"
            role="img"
            aria-label={`${five}% five stars, ${four}% four stars, ${three + two + one}% three stars or fewer`}
          >
            {app.ratingDist.map((percent, index) => (
              <span key={index} style={{ width: `${percent}%`, background: segmentShades[index] }} />
            ))}
          </div>
          <ul className="text-muted mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[13px]" aria-hidden="true">
            <li className="flex items-center gap-1.5">
              <span className="bg-primary h-2 w-2 rounded-full" />
              {five}% five stars
            </li>
            <li className="flex items-center gap-1.5">
              <span className="bg-accent h-2 w-2 rounded-full" />
              {four}% four stars
            </li>
            <li className="flex items-center gap-1.5">
              <span className="bg-muted h-2 w-2 rounded-full" />
              {three + two + one}% three or fewer
            </li>
          </ul>
        </div>

        <dl className="border-line mt-6 grid gap-x-8 gap-y-4 border-t pt-6 sm:grid-cols-2 lg:grid-cols-1">
          {app.aspects.map((aspect) => (
            <div key={aspect.label}>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-ink-2 text-sm">{aspect.label}</dt>
                <dd className="text-ink text-sm font-semibold tabular-nums">{aspect.value.toFixed(1)}</dd>
              </div>
              <span className="bg-surface-2 mt-2 block h-1.5 overflow-hidden rounded-full" aria-hidden="true">
                <span className="bg-primary block h-full rounded-full" style={{ width: `${(aspect.value / 5) * 100}%` }} />
              </span>
            </div>
          ))}
        </dl>

        <p className="text-ink border-line mt-6 border-t pt-5 text-sm font-semibold">How reviewers used it</p>
        <ul className="mt-3 flex flex-wrap gap-2">
        {usageCounts
          .filter((item) => item.count > 0)
          .map((item) => {
            const Icon = usage[item.key].icon;
            return (
              <li key={item.key} className="chip">
                <Icon size={13} className="text-accent" aria-hidden="true" />
                {usage[item.key].label}
                <span className="text-muted">{item.count}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <ul className="grid auto-rows-fr gap-4 md:grid-cols-2">
        {app.reviews.map((review) => {
          const kind = usage[review.used] ?? { label: "Reviewed", icon: Hammer };
          return (
            <li key={review.name + review.date} className="card flex flex-col p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-accent inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-wide uppercase">
                  <kind.icon size={13} aria-hidden="true" />
                  {kind.label}
                </span>
                <Score value={review.rating} />
              </div>
              <blockquote className="text-ink-2 relative mt-4 flex-1 text-[15px] leading-relaxed">
                <Quote size={18} className="text-line absolute -top-1 -left-1 -scale-x-100" aria-hidden="true" />
                <p className="pl-6">{review.text}</p>
              </blockquote>
              <footer className="border-line mt-5 flex items-center gap-3 border-t pt-4">
                <span className="bg-accent-soft text-accent flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-semibold" aria-hidden="true">
                  {initials(review.name)}
                </span>
                <span className="text-ink text-sm font-medium">{review.name}</span>
                <span className="text-muted ml-auto text-[12px]">{shortDate(review.date)}</span>
              </footer>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
