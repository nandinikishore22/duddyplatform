import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function Section({ title, eyebrow, description, href, linkLabel = "See all", children, className = "", id }) {
  return (
    <section id={id} className={`container-page mt-16${className}`}>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
          <h2 className="text-ink text-2xl font-bold tracking-tight sm:text-[28px]">{title}</h2>
          {description && <p className="text-muted mt-1.5 text-[15px]">{description}</p>}
        </div>
        {href && (
          <Link href={href} className="text-accent inline-flex shrink-0 items-center gap-1 text-sm font-semibold hover:underline">
            {linkLabel}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
