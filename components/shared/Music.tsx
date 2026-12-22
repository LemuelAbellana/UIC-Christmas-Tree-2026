"use client";

import { useEffect, useRef, useState } from "react";

const KEY = "music";
function isOff() {
  try {
    return localStorage.getItem(KEY) === "off";
  } catch {
    return false;
  }
}

// The two players on the page, for startJingle and stopJingle.
let players: { song: HTMLAudioElement; jingle: HTMLAudioElement } | undefined;
// The song was playing when the jingle started, so it goes on afterwards.
let songWaits = false;

/**
 * Plays a short jingle (public/music/<name>.mp3), also when the visitor turned the music off.
 * A song that is playing pauses for it and goes on when it ends; a song that is off stays off.
 * Call it directly in the tap: iPhones refuse sound that starts later.
 */
export function startJingle(name: "hang" | "seal") {
  if (!players) return;
  const { song, jingle } = players;
  songWaits ||= !song.paused; // still true if the jingle before this one has not ended
  song.pause();
  jingle.src = `/music/${name}.mp3`;
  jingle.play().catch((error: DOMException) => {
    // "AbortError": it was stopped or started again on purpose.
    if (error.name !== "AbortError") stopJingle();
  });
}

/** The jingle is over, or saving failed: back to the song, if it was playing before. */
export function stopJingle() {
  // In another tab everything is silent. The jingle finishes when the visitor is back.
  if (!players || document.hidden) return;
  players.jingle.pause();
  if (songWaits) players.song.play().catch(() => {});
  songWaits = false;
}

/** A Christmas song with an on/off button. Browsers allow sound only after a tap, so it starts with the first one ("Enter"). */
export function Music() {
  const audio = useRef<HTMLAudioElement>(null);
  const jingleAudio = useRef<HTMLAudioElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const song = audio.current!;
    const jingle = jingleAudio.current!;
    players = { song, jingle };
    const gestures = ["click", "keydown"] as const;
    const stopWaiting = () =>
      gestures.forEach((name) => removeEventListener(name, start));
    function start(event: Event) {
      if (button.current!.contains(event.target as Node)) return stopWaiting();
      if (!jingle.paused) return;
      // Not allowed yet (the Esc key, for example): the next tap tries again.
      song.play().then(stopWaiting, () => {});
    }
    if (!isOff()) gestures.forEach((name) => addEventListener(name, start));

    // Silent while the visitor is in another tab or app.
    let playing: HTMLAudioElement | undefined;
    const onVisibility = () => {
      if (document.hidden) {
        playing = [song, jingle].find((player) => !player.paused);
        playing?.pause();
      } else playing?.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stopWaiting();
      document.removeEventListener("visibilitychange", onVisibility);
      song.pause();
      jingle.pause();
      players = undefined;
      songWaits = false;
    };
  }, []);

  // About the song only: a jingle can also play while the music is off.
  const showState = () => setOn(!audio.current!.paused || songWaits);

  function toggle() {
    const song = audio.current!;
    // Before the song starts, so they never play together.
    jingleAudio.current!.pause();
    songWaits = false;
    if (on) song.pause();
    else song.play().catch(() => {});
    showState();
    try {
      localStorage.setItem(KEY, on ? "off" : "on");
    } catch {} // Not remembered, but it still works.
  }

  return (
    <>
      <audio
        ref={audio}
        src="/music/we-wish-you.mp3"
        loop
        preload="none"
        onPlay={showState}
        onPause={showState}
      />
      <audio
        ref={jingleAudio}
        preload="none"
        onEnded={stopJingle}
        onError={stopJingle}
      />
      <button
        ref={button}
        type="button"
        aria-label="Christmas music"
        aria-pressed={on}
        title={on ? "Turn the music off" : "Turn the music on"}
        onClick={toggle}
        className={`text-berry shadow-soft border-line fixed top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] z-40 grid size-12 place-items-center rounded-full border transition-colors duration-200 lg:top-auto lg:right-6 lg:bottom-6 ${on ? "bg-butter" : "bg-cloud"}`}
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-6 fill-none stroke-current stroke-[2.25]"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 18V6l11-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M20 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0" />
          {!on && <path d="M3 3l18 18" />}
        </svg>
      </button>
    </>
  );
}
