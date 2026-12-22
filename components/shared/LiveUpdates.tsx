"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef } from "react";

const EVERY = 15_000;
// A forgotten open tab would keep the free Neon database awake and use up its monthly hours.
const STOP_AFTER = 10 * 60_000;

/** Reading a pop-up or writing. An open goal could drop off the page, and a failed refresh would lose the text. */
function isInUse() {
  return (
    document.querySelector("dialog[open]") !== null ||
    [...document.querySelectorAll("textarea")].some(
      (box) => box.value !== "" && box.checkVisibility(),
    )
  );
}

/**
 * Loads the page's data again when someone else posted. `version` is what latest() said for this page.
 * `list`: new items push the others along, so it waits until the visitor is back at the top.
 */
export function LiveUpdates({
  version,
  list = false,
}: {
  version: string;
  list?: boolean;
}) {
  const router = useRouter();
  const refreshedFor = useRef<string>(undefined);

  const compare = useEffectEvent((answer: string) => {
    if (answer === version) {
      refreshedFor.current = undefined;
    } else if (answer !== refreshedFor.current) {
      if (isInUse() || (list && scrollY > 200)) return; // the next check tries again
      // Once per answer: it can be 5 seconds older than this page, and then a refresh never makes them equal.
      refreshedFor.current = answer;
      router.refresh();
    }
  });

  useEffect(() => {
    let lastActive = Date.now();
    let checking = false;
    const listening = new AbortController();
    const { signal } = listening;
    const isIdle = () => Date.now() - lastActive > STOP_AFTER;

    async function check() {
      if (checking || document.hidden || isIdle()) return;
      checking = true;
      try {
        const response = await fetch("/api/latest", {
          signal: AbortSignal.timeout(10_000), // or one stuck request would stop all later checks
        });
        const answer = await response.text();
        if (response.ok && !signal.aborted) compare(answer);
      } catch {
        // No connection. The next check tries again.
      } finally {
        checking = false;
      }
    }
    function onActivity() {
      const wasIdle = isIdle();
      lastActive = Date.now();
      if (wasIdle) check();
    }

    const timer = setInterval(check, EVERY);
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.hidden) return;
        lastActive = Date.now(); // coming back to the tab is activity too
        check();
      },
      { signal },
    );
    for (const kind of ["pointerdown", "pointermove", "keydown", "scroll"])
      addEventListener(kind, onActivity, {
        signal,
        passive: true,
        capture: true, // scrolling inside a pop-up only shows up this way
      });
    return () => {
      clearInterval(timer);
      listening.abort();
    };
  }, []);

  return null;
}
