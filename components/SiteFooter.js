import Link from "next/link";
import { Logo } from "./SiteHeader";

const columns = [
  {
    title: "Marketplace",
    links: [
      { href: "/apps", label: "Browse apps" },
      { href: "/apps?sort=rated", label: "Top rated" },
      { href: "/developers", label: "Developers" },
    ],
  },
  {
    title: "For developers",
    links: [
      { href: "/publish", label: "Publish your app" },
      { href: "/icon-maker", label: "Icon maker" },
      { href: "/screenshot-maker", label: "Screenshot maker" },
      { href: "/publish#premium", label: "Premium placement" },
      { href: "https://docs.duddy.io/", label: "Duddy docs", external: true },
    ],
  },
  {
    title: "Duddy",
    links: [
      { href: "https://duddy.io/", label: "duddy.io", external: true },
      { href: "https://duddy.io/pricing", label: "Pricing", external: true },
      { href: "https://duddy.io/privacy-policy", label: "Privacy policy", external: true },
      { href: "https://duddy.io/terms-of-use", label: "Terms of use", external: true },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-line mt-20 border-t">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="text-muted mt-4 max-w-xs text-sm leading-relaxed">
            Real apps built on Duddy, shared by the people who made them. Find one that fits, or the developer to build yours.
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <h2 className="text-ink text-sm font-semibold">{column.title}</h2>
            <ul className="mt-3 space-y-2">
              {column.links.map((link) => (
                <li key={link.label}>
                  {link.external ? (
                    <a href={link.href} target="_blank" rel="noreferrer" className="text-muted hover:text-ink text-sm">
                      {link.label}
                    </a>
                  ) : (
                    <Link href={link.href} className="text-muted hover:text-ink text-sm">
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-line border-t">
        <p className="container-page text-muted py-5 text-[13px]">
          Listings shown are sample data for the marketplace preview.
        </p>
      </div>
    </footer>
  );
}
