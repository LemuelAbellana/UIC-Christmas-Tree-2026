// In the browser too, so the page sends each note's text and not its whole markup a second time.
"use client";

import { OpenNote } from "@/components/capsule/OpenNote";
import type { AUDIENCES } from "@/lib/audience";
import styles from "./tile.module.css";

type Note = {
  body: string;
  name: string | null;
  createdAt: Date;
  ago: string; // worked out on the server, so the browser can't disagree
};

/** The list around the tiles: gift tags on a cord, or loose paper notes. */
export function Tiles({
  look,
  children,
}: {
  look: "tags" | "notes";
  children: React.ReactNode;
}) {
  return <ul className={styles[look]}>{children}</ul>;
}

/** A message: a gift tag in the color of who it is for. */
export function GiftTag({
  to,
  ...note
}: Note & { to: (typeof AUDIENCES)[number] }) {
  const onGreen = to.id === "uic";
  return (
    <li className={`${styles.hanging} rise`}>
      <svg
        aria-hidden
        viewBox="0 0 100 20"
        preserveAspectRatio="none"
        className={styles.cord}
      >
        <path
          d="M0 2Q50 26 100 2"
          fill="none"
          stroke="var(--color-berry)"
          strokeWidth="2.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className={styles.shadow}>
        <div
          className={`${styles.tag} relative ${onGreen ? "text-cloud" : "text-ink"}`}
          style={{ background: to.color }}
        >
          <span className={styles.hole} />
          <p className="font-display mb-3 flex items-center gap-2.5 text-xl">
            <span
              aria-hidden
              className={`${to.id === "myself" ? "bg-mint" : "bg-cloud"} grid size-10 place-items-center rounded-full font-sans text-xl`}
            >
              {to.emoji}
            </span>
            To {to.label}
          </p>
          <Words {...note} />
        </div>
      </div>
      <Ribbon
        color={onGreen ? "var(--color-butter-deep)" : "var(--color-green)"}
      />
    </li>
  );
}

/** A goal: a sheet of folded paper, like the plane it flew off as. Long ones are cut short; a tap opens the whole goal. */
export function PaperNote(note: Note) {
  return (
    <li className={`${styles.shadow} rise`}>
      <div className={styles.paper}>
        <Plane />
        <Words {...note} short />
      </div>
      <OpenNote
        label={`Open the goal from ${note.name ?? "Anonymous"}`}
        className={styles.opened}
      >
        <Plane />
        <Words {...note} />
      </OpenNote>
    </li>
  );
}

function Plane() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 96 40"
      className={`${styles.plane} mb-3 h-10 w-24`}
    >
      <path
        d="M2 32C14 40 26 36 28 27S18 16 17 25s14 12 30 2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <path d="M92 3 50 17l12 6Z" fill="currentColor" />
      <path d="M92 3 62 23l2 13 7-9Z" className={styles.wing} />
      <path d="M92 3 71 27l12 6Z" fill="currentColor" />
    </svg>
  );
}

function Words({
  body,
  name,
  createdAt,
  ago,
  short = false,
}: Note & { short?: boolean }) {
  // The fewer the words, the bigger they are written.
  const size =
    body.length <= 60
      ? "text-2xl leading-8 font-semibold"
      : body.length <= 200
        ? "text-xl leading-[1.875rem] font-medium"
        : "text-lg leading-7 font-medium";
  return (
    <>
      <p
        className={`wrap-anywhere whitespace-pre-line ${size} ${short ? "line-clamp-5" : ""}`}
      >
        {body}
      </p>
      <p className="mt-5 flex flex-wrap items-baseline justify-between gap-x-3 border-t-2 border-dashed border-current/35 pt-3">
        <span className="min-w-0 font-bold wrap-anywhere">
          —&nbsp;{name ?? "Anonymous"}
        </span>
        <time dateTime={createdAt.toISOString()} className="text-sm">
          {ago}
        </time>
      </p>
    </>
  );
}

/** Tied to the cord with a bow, then down through the hole. */
function Ribbon({ color }: { color: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 64 74"
      className={styles.ribbon}
      fill="none"
      stroke={color}
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M32 12C22 30 24 46 32 60 40 46 42 30 32 12" />
      <path d="M32 12C20-2 6 0 6 10s14 14 26 2C44-2 58 0 58 10s-14 14-26 2" />
      <path d="M32 12 18 32M32 12l14 20" />
      <circle cx="32" cy="12" r="3.5" fill={color} />
    </svg>
  );
}
