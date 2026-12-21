"use client";

import { useState } from "react";
import { AppRow } from "../AppCard";

const tabs = [
  { key: "trending", label: "Trending" },
  { key: "rated", label: "Top rated" },
  { key: "fresh", label: "Just added" },
];

// Numbered charts, three columns of three on wide screens.
export function TopCharts({ charts }) {
  const [tab, setTab] = useState("trending");

  return (
    <div>
      <div className="flex gap-2" role="tablist" aria-label="Top charts">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            id={`chart-tab-${item.key}`}
            aria-selected={tab === item.key}
            aria-controls="chart-panel"
            onClick={() => setTab(item.key)}
            className={`chip cursor-pointer ${tab === item.key ? "chip-active" : "hover:bg-surface-2"}`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <ol
        id="chart-panel"
        role="tabpanel"
        aria-labelledby={`chart-tab-${tab}`}
        className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-1 md:grid-flow-col md:grid-cols-2 md:grid-rows-5 lg:grid-cols-3 lg:grid-rows-3"
      >
        {charts[tab].map((app, index) => (
          <li key={app.slug} className={`min-w-0 ${index >= 5 ? "hidden md:block" : ""}`}>
            <AppRow app={app} rank={index + 1} />
          </li>
        ))}
      </ol>
    </div>
  );
}
