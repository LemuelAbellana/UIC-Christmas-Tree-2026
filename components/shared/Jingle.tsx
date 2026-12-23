"use client";

import { useEffect, useRef } from "react";

// The player on the page, for startJingle and stopJingle.
let player: HTMLAudioElement | null = null;

/**
 * Plays a short jingle (public/music/<name>.mp3).
 * Call it directly in the tap: iPhones refuse sound that starts later.
 */
export function startJingle(name: "hang" | "seal") {
  if (!player) return;
  player.src = `/music/${name}.mp3`;
  player.play().catch(() => {}); // Without sound, everything still works.
}

/** Saving failed, or there is nothing left to hear it for. */
export function stopJingle() {
  // In another tab everything is silent. The jingle finishes when the visitor is back.
  if (!document.hidden) player?.pause();
}

/** The player for the jingles. Silent while the visitor is in another tab or app. */
export function Jingle() {
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const jingle = audio.current!;
    player = jingle;
    let wasPlaying = false;
    const onVisibility = () => {
      if (document.hidden) {
        wasPlaying = !jingle.paused;
        jingle.pause();
      } else if (wasPlaying) jingle.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      jingle.pause();
      player = null;
    };
  }, []);

  return <audio ref={audio} preload="none" />;
}
