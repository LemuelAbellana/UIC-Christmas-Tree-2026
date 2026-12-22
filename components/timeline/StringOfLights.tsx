"use client";

import { useEffect, useRef } from "react";
import { MONTHS, monthAfter } from "@/lib/timeline/months";
import styles from "./timeline.module.css";

// The wire is one curve (a parabola), so every bulb can work out where it hangs.
const TOP = 10;
const SAG = 30;
const wireY = (x: number) => TOP + 4 * SAG * x * (1 - x);
// The ornament colors, without gold: only the open month is gold.
const COLORS = [
  "var(--color-coral)",
  "var(--color-cloud)",
  "var(--color-green)",
];
const SWING = [-3, 2, -1, 3, -2, 1, -3, 2, -2, 3, -1, 2];

// Runs while the page is still loading, so the string never slides under a finger that is about to tap a month.
const START_AT_THE_LIT_BULB = `{
  const row = document.getElementById("lights");
  const bulb = row.querySelector("[aria-selected=true]");
  row.scrollTo({ left: bulb.offsetLeft - (row.clientWidth - bulb.offsetWidth) / 2, behavior: "instant" });
}`;

/** Twelve bulbs on one wire, JAN to DEC. The open month is lit. */
export function StringOfLights({
  open,
  onOpen,
}: {
  open: number;
  onOpen: (month: number) => void;
}) {
  const row = useRef<HTMLDivElement>(null);

  // Keeps the lit bulb in view on phones. Moves only the string, never the page.
  useEffect(() => {
    const bulb = document.getElementById(`tab-${open}`);
    if (!row.current || !bulb) return;
    row.current.scrollTo({
      left: bulb.offsetLeft - (row.current.clientWidth - bulb.offsetWidth) / 2,
    });
  }, [open]);

  function onKeyDown(event: React.KeyboardEvent) {
    const month = {
      ArrowLeft: monthAfter(open, -1),
      ArrowRight: monthAfter(open, 1),
      Home: 1,
      End: 12,
    }[event.key];
    if (!month || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    onOpen(month);
    document.getElementById(`tab-${month}`)?.focus({ preventScroll: true });
  }

  return (
    <div
      ref={row}
      id="lights"
      className="-mx-4 -mt-7 -mb-4 [scrollbar-width:none] overflow-x-auto overflow-y-hidden pt-7 pb-4 motion-safe:scroll-smooth sm:-mx-6 lg:mx-0 lg:overflow-visible"
    >
      <div className="relative min-w-[48rem] overflow-x-clip lg:overflow-visible">
        <svg
          aria-hidden
          viewBox="0 0 1200 138"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-0 h-[138px] w-full lg:overflow-visible"
        >
          <defs>
            <linearGradient id="bulb-on" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--color-gold)" />
              <stop offset="0.55" stopColor="var(--color-butter)" />
              <stop offset="1" stopColor="var(--color-gold)" />
            </linearGradient>
          </defs>
          {/* Runs a full width past both ends, so on wide screens it leaves the page instead of stopping. */}
          <path
            d={`M-1200 ${TOP - 8 * SAG}Q600 ${TOP + 10 * SAG} 2400 ${TOP - 8 * SAG}`}
            fill="none"
            stroke="var(--color-berry)"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div
          role="tablist"
          aria-label="Months of 2026"
          onKeyDown={onKeyDown}
          className="flex h-[138px]"
        >
          {MONTHS.map((name, i) => {
            const lit = i + 1 === open;
            return (
              <button
                key={name}
                type="button"
                role="tab"
                id={`tab-${i + 1}`}
                aria-label={name}
                aria-selected={lit}
                aria-controls={`month-${i + 1}`}
                tabIndex={lit ? 0 : -1}
                onClick={() => onOpen(i + 1)}
                style={{ paddingTop: wireY((i + 0.5) / 12) - 4 }}
                className="group relative flex min-w-11 flex-1 touch-manipulation flex-col items-center rounded-xl focus-visible:-outline-offset-3"
              >
                <span
                  style={{ rotate: `${SWING[i]}deg` }}
                  className="relative origin-top transition-transform group-active:scale-110"
                >
                  {lit && <span className={styles.glow} />}
                  <Bulb lit={lit} color={COLORS[i % 3]} />
                </span>
                <span
                  className={`relative mt-1 rounded-full px-2.5 text-sm leading-6 uppercase ${lit ? "bg-butter text-base font-extrabold" : "font-semibold group-hover:font-extrabold"}`}
                >
                  {name.slice(0, 3)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: START_AT_THE_LIT_BULB }}
      />
    </div>
  );
}

function Bulb({ lit, color }: { lit: boolean; color: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 40 68"
      className={`relative ${lit ? `h-[82px] w-12 ${styles.sway}` : "h-[68px] w-10"}`}
      style={{ "--bulb": color } as React.CSSProperties}
    >
      <path
        d="M15 18C9 23 6 29 6 36c0 12 8 22 14 28 6-6 14-16 14-28 0-7-3-13-9-18Z"
        className={lit ? "" : styles.unlit}
        fill="url(#bulb-on)"
        stroke="var(--color-gold)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12 38c-.4-5 1.4-9.5 4.5-12.5"
        fill="none"
        stroke="var(--color-cloud)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* The cap that clips the bulb to the wire. */}
      <rect
        x="16"
        y="0"
        width="8"
        height="8"
        rx="3"
        fill="var(--color-berry)"
      />
      <rect
        x="12.5"
        y="6"
        width="15"
        height="13"
        rx="3"
        fill="var(--color-berry)"
      />
      <path
        d="M13 10.5h14M13 14.5h14"
        stroke="var(--color-crimson)"
        strokeWidth="1.5"
      />
    </svg>
  );
}
