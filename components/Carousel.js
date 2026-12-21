"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Scroll-snap shelf with previous / next buttons. Swipes natively on touch.
export function Carousel({ children, label, className = "", arrows = "side", arrowsClassName = "" }) {
  const track = useRef(null);

  function move(direction) {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: "smooth" });
  }

  const button =
    "border-line bg-surface text-ink hover:bg-surface-2 hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full border shadow-card md:flex";

  return (
    <div className="relative" role="region" aria-label={label}>
      <div ref={track} className={`shelf ${className}`} tabIndex={0}>
        {children}
      </div>
      <div
        className={`${
          arrows === "side"
            ? "pointer-events-none absolute inset-y-0 -right-3 -left-3 flex items-center justify-between"
            : "absolute right-4 bottom-4 flex gap-2"
        } ${arrowsClassName}`}
      >
        <button type="button" onClick={() => move(-1)} className={`${button} pointer-events-auto`} aria-label="Scroll back">
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => move(1)} className={`${button} pointer-events-auto`} aria-label="Scroll forward">
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
