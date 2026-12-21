import { DeveloperCard } from "@/components/DeveloperCard";
import { getDevelopers } from "@/lib/marketplace";

export const metadata = {
  title: "Developers",
  description: "Studios, agencies and independent developers who build apps on Duddy and take on client work.",
};

export default function DevelopersPage() {
  const developers = getDevelopers();
  const premium = developers.filter((developer) => developer.premium);
  const others = developers.filter((developer) => !developer.premium);

  return (
    <div className="container-page pt-10">
      <p className="eyebrow">Developers</p>
      <h1 className="text-ink mt-2 text-4xl font-bold tracking-tight">Hire someone who builds on Duddy</h1>
      <p className="text-ink-2 mt-3 max-w-2xl text-[17px] leading-relaxed">
        Every developer here has at least one public app you can open and inspect. Sign in with Duddy to message any of them.
      </p>

      <section className="mt-10">
        <div className="mb-4">
          <p className="text-muted text-[11px] font-semibold tracking-[0.14em] uppercase">Sponsored</p>
          <h2 className="text-ink text-xl font-bold tracking-tight">Premium developers</h2>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {premium.map((developer) => (
            <li key={developer.slug}>
              <DeveloperCard developer={developer} className="h-full" />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-ink mb-4 text-xl font-bold tracking-tight">All developers</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((developer) => (
            <li key={developer.slug}>
              <DeveloperCard developer={developer} className="h-full" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
