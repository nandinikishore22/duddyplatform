import { Suspense } from "react";
import { BrowseApps } from "@/components/BrowseApps";
import { getApps, getCategories } from "@/lib/marketplace";

export const metadata = {
  title: "Browse apps",
  description: "Search and filter every public app built on Duddy.",
};

export default function AppsPage() {
  return (
    <div className="container-page pt-10">
      <p className="eyebrow">Apps</p>
      <h1 className="text-ink mt-2 mb-6 text-4xl font-bold tracking-tight">Browse every public app</h1>
      <Suspense fallback={<p className="text-muted py-16 text-center">Loading apps…</p>}>
        <BrowseApps apps={getApps()} categories={getCategories()} />
      </Suspense>
    </div>
  );
}
