"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

// Shows the first `initial` paragraphs, with the rest behind "Read more".
export function ExpandableText({ paragraphs, initial = 2 }) {
  const [open, setOpen] = useState(false);
  const visible = open ? paragraphs : paragraphs.slice(0, initial);

  return (
    <div>
      <div className="text-ink-2 space-y-4 text-[16px] leading-[1.7]">
        {visible.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      {paragraphs.length > initial && (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="text-accent mt-4 inline-flex cursor-pointer items-center gap-1 text-sm font-semibold hover:underline"
        >
          {open ? "Show less" : "Read the full description"}
          <ChevronDown size={15} className={open ? "rotate-180" : ""} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
