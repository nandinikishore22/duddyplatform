"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { AppCard } from "./AppCard";

const sorts = [
  { value: "trending", label: "Trending" },
  { value: "new", label: "Newest" },
  { value: "rated", label: "Top rated" },
];

const sorters = {
  trending: (a, b) => b.weeklyViews - a.weeklyViews,
  new: (a, b) => b.publishedAt.localeCompare(a.publishedAt),
  rated: (a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount,
};

function matches(app, query) {
  const haystack = [app.name, app.tagline, app.developer.name, app.category.name, ...app.tags, ...app.integrations]
    .join(" ")
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

// Filters live in the URL (?q, ?category, ?clone, ?sort) so results can be shared and bookmarked.
export function BrowseApps({ apps, categories }) {
  const router = useRouter();
  const params = useSearchParams();
  const query = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const cloneOnly = params.get("clone") === "1";
  const sort = sorters[params.get("sort")] ? params.get("sort") : "trending";

  function update(changes) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const search = next.toString();
    router.replace(search ? `/apps?${search}` : "/apps", { scroll: false });
  }

  const results = apps
    .filter((app) => !category || app.category.slug === category)
    .filter((app) => !cloneOnly || app.allowClone)
    .filter((app) => !query || matches(app, query))
    .sort(sorters[sort]);

  const filtered = Boolean(query || category || cloneOnly);

  return (
    <div>
      <form
        role="search"
        className="relative max-w-xl"
        onSubmit={(event) => {
          event.preventDefault();
          update({ q: new FormData(event.currentTarget).get("q").trim() });
        }}
      >
        <Search size={18} className="text-muted pointer-events-none absolute top-1/2 left-4 -translate-y-1/2" aria-hidden="true" />
        <input
          key={query}
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Search by name, feature or developer"
          aria-label="Search apps"
          className="field h-12 rounded-xl pr-24 pl-11 text-[15px]"
        />
        <button type="submit" className="btn btn-primary absolute top-1/2 right-1 -translate-y-1/2">
          Search
        </button>
      </form>

      <div className="shelf mt-5 gap-2" role="group" aria-label="Category">
        <button type="button" onClick={() => update({ category: "" })} aria-pressed={!category} className={`chip cursor-pointer ${!category ? "chip-active" : "hover:bg-surface-2"}`}>
          All
        </button>
        {categories.map((item) => (
          <button
            key={item.slug}
            type="button"
            onClick={() => update({ category: item.slug })}
            aria-pressed={category === item.slug}
            className={`chip cursor-pointer ${category === item.slug ? "chip-active" : "hover:bg-surface-2"}`}
          >
            {item.name}
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-ink-2 text-sm" aria-live="polite">
          <span className="text-ink font-semibold">{results.length}</span> {results.length === 1 ? "app" : "apps"}
          {query && (
            <>
              {" "}
              for “{query}”
            </>
          )}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <label className="text-ink-2 flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={cloneOnly} onChange={(event) => update({ clone: event.target.checked ? "1" : "" })} className="accent-primary h-4 w-4" />
            Open to copy
          </label>
          <label className="text-ink-2 flex items-center gap-2 text-sm">
            Sort by
            <select value={sort} onChange={(event) => update({ sort: event.target.value === "trending" ? "" : event.target.value })} className="field h-9 w-auto py-0 pr-8">
              {sorts.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {results.length > 0 ? (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((app) => (
            <li key={app.slug}>
              <AppCard app={app} className="h-full" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="card mt-5 flex flex-col items-center px-6 py-16 text-center">
          <h2 className="text-ink text-lg font-semibold">No apps match those filters</h2>
          <p className="text-muted mt-1 text-sm">Try a broader search, or clear the filters to see everything.</p>
        </div>
      )}

      {filtered && (
        <button type="button" onClick={() => router.replace("/apps", { scroll: false })} className="btn btn-ghost mt-5">
          <X size={15} aria-hidden="true" />
          Clear filters
        </button>
      )}
    </div>
  );
}
