"use client";

import { useOptimistic, useState, useTransition } from "react";
import { setAttending } from "@/lib/timeline/actions";
import { attendeeLabel } from "@/lib/timeline/months";
import styles from "./timeline.module.css";

export function AttendButton({
  eventId,
  title,
  attending,
  count,
}: {
  eventId: number;
  title: string;
  attending: boolean;
  count: number;
}) {
  // Shows the new answer right away, then whatever the server says: the new count, or the old one if saving failed.
  const [shown, setShown] = useOptimistic({ attending, count });
  const [saving, startSaving] = useTransition();
  const [error, setError] = useState<string | null>(null);
  // Only a fresh yes is celebrated, not one remembered from an earlier visit.
  const [celebrating, setCelebrating] = useState(false);

  function toggle() {
    if (saving) return; // the second tap of a quick double tap
    const next = !attending;
    setError(null);
    setCelebrating(next);
    startSaving(async () => {
      setShown({ attending: next, count: count + (next ? 1 : -1) });
      try {
        const result = await setAttending(eventId, next);
        if (!result.ok) setError(result.error);
      } catch {
        setError("That didn’t save. Check your connection and try again.");
      }
    });
  }

  const words = shown.attending ? "You were there" : "I was there";

  return (
    <div className="mt-auto w-full">
      <button
        type="button"
        aria-pressed={shown.attending}
        aria-label={`${words}: ${title}`}
        onClick={toggle}
        onAnimationEnd={() => setCelebrating(false)}
        className={`btn relative min-h-13 w-full gap-2.5 px-3 text-base ${shown.attending ? "btn-primary" : "btn-outline"} ${celebrating ? styles.pop : ""}`}
      >
        <CheckCircle checked={shown.attending} />
        {words}
        {celebrating && <Confetti />}
      </button>
      {/* Always this tall, so the first vote doesn't push anything. Empty, it is the wide bottom edge of the print. */}
      <p className="text-green-deep mt-1.5 flex h-7 items-center justify-center gap-1.5 font-bold">
        {shown.count > 0 && (
          <>
            <People />
            {attendeeLabel(shown.count)}
          </>
        )}
      </p>
      <p role="alert" className="text-crimson text-center text-sm">
        {error}
      </p>
    </div>
  );
}

function CheckCircle({ checked }: { checked: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0">
      <circle
        cx="12"
        cy="12"
        r="10.5"
        fill={checked ? "var(--color-cloud)" : "var(--color-mint)"}
        stroke={checked ? "var(--color-cloud)" : "var(--color-green)"}
        strokeWidth="2.5"
      />
      {checked && (
        <path
          d="m7 12.5 3.5 3.5L17 8.5"
          fill="none"
          stroke="var(--color-green)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

function People() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-5 shrink-0"
    >
      <circle cx="9" cy="8" r="4" />
      <path d="M1.5 20a7.5 7.5 0 0 1 15 0Z" />
      <path d="M15.5 11.8a4 4 0 0 0 0-7.6 6 6 0 0 1 0 7.6ZM18.6 20h3.9a7.5 7.5 0 0 0-5.7-7.3A9.5 9.5 0 0 1 18.6 20Z" />
    </svg>
  );
}

const CONFETTI = ["gold", "coral", "green", "butter", "crimson"];

/** Ten bits of paper that jump off the button once. */
function Confetti() {
  return Array.from({ length: 10 }, (_, i) => (
    <span
      key={i}
      aria-hidden
      className={styles.confetti}
      style={
        {
          left: `${5 + i * 10}%`,
          background: `var(--color-${CONFETTI[i % CONFETTI.length]})`,
          "--x": `${(i - 4.5) * 10}px`,
          "--y": `${[-64, -44, 46, -74, -54][i % 5]}px`,
        } as React.CSSProperties
      }
    />
  ));
}
