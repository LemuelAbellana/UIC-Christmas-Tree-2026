"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import { MONTHS, monthAfter } from "@/lib/timeline/months";
import { StringOfLights } from "./StringOfLights";
import styles from "./timeline.module.css";

/** The lights, the open month, and the previous and next buttons. `children` holds January to December. */
export function Months({
  start,
  children,
}: {
  start: number;
  children: React.ReactNode[];
}) {
  const [open, setOpen] = useState(start);

  function walk(month: number) {
    flushSync(() => setOpen(month));
    // On touch screens every month is equally tall, so the buttons stay under the thumb.
    if (matchMedia("(pointer: coarse)").matches) return;
    const name = document.getElementById(`month-${month}-name`)!;
    const { top, bottom } = name.getBoundingClientRect();
    // The page's own scroll padding is the space the top bar needs.
    const covered = parseFloat(
      getComputedStyle(document.documentElement).scrollPaddingTop,
    );
    if (top < covered || bottom > innerHeight) name.scrollIntoView();
  }

  const previous = monthAfter(open, -1);
  const next = monthAfter(open, 1);

  return (
    <>
      <StringOfLights open={open} onOpen={setOpen} />
      {/* Every month stays in the page: "I was there" answers survive, and hidden photos don't load. */}
      {MONTHS.map((name, i) => (
        <div
          key={name}
          role="tabpanel"
          id={`month-${i + 1}`}
          aria-labelledby={`tab-${i + 1}`}
          hidden={i + 1 !== open}
          // Always as tall as the tallest month, so the buttons below stay under the thumb. Computers wrap the photos instead.
          className={`${styles.panel} flex min-h-[34rem] flex-col sm:min-h-[35.5rem] lg:pointer-fine:min-h-0`}
        >
          <h3
            id={`month-${i + 1}-name`}
            className="text-crimson font-display mt-2 text-center text-5xl font-normal"
          >
            {name}
          </h3>
          {children[i]}
        </div>
      ))}
      <nav
        aria-label="Walk through the year"
        className="flex justify-center gap-3"
      >
        <button
          type="button"
          aria-label={`Previous month: ${MONTHS[previous - 1]}`}
          onClick={() => walk(previous)}
          className="btn bg-butter-deep text-ink shadow-soft min-h-13 max-w-52 flex-1 px-2 text-base hover:brightness-95 active:brightness-90"
        >
          <Arrow className="rotate-180" />
          {MONTHS[previous - 1]}
        </button>
        <button
          type="button"
          aria-label={`Next month: ${MONTHS[next - 1]}`}
          onClick={() => walk(next)}
          className="btn bg-coral text-ink shadow-soft min-h-13 max-w-52 flex-1 px-2 text-base hover:brightness-95 active:brightness-90"
        >
          {MONTHS[next - 1]}
          <Arrow />
        </button>
      </nav>
    </>
  );
}

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`size-5 shrink-0 ${className}`}
    >
      <path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5" />
    </svg>
  );
}
