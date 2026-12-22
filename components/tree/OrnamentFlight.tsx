"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { createPortal } from "react-dom";
import type { Audience } from "@/lib/audience";
import { createOrnamentScene } from "./ornament-scene";
import styles from "./tree.module.css";

/** Whatever goes wrong, the layer is gone after this many milliseconds. */
const AT_MOST = 12_000;

/**
 * The 3D moment after hanging an ornament: it spins in front of the page, then flies to its spot.
 * onLand: show the real ornament now. onDone: the layer can go. Both are always called.
 */
export function OrnamentFlight({
  id,
  audience,
  onLand,
  onDone,
}: {
  id: number;
  audience: Audience;
  onLand: () => void;
  onDone: () => void;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const landed = useEffectEvent(onLand);
  const done = useEffectEvent(onDone);

  useEffect(() => {
    const box = layer.current!;
    const cover = veil.current!; // one more frame can be drawn after React clears the ref
    let scene: Awaited<ReturnType<typeof createOrnamentScene>> | undefined;
    let gone = false;

    function giveUp() {
      if (gone) return;
      landed();
      done();
    }
    const canvas = document.createElement("canvas");
    canvas.className = styles.flightCanvas;
    box.append(canvas);

    createOrnamentScene(box, canvas, audience, {
      findSpot() {
        const ball = document.getElementById(
          `ornament-${id}`,
        )?.firstElementChild;
        if (!ball) return null;
        const { left, top, width, height } = ball.getBoundingClientRect();
        return { x: left + width / 2, y: top + height / 2, radius: width / 2 };
      },
      onVeil: (opacity) => (cover.style.opacity = `${opacity}`),
      onLand() {
        box.style.pointerEvents = "none"; // the page works again while the last sparkles fall
        landed();
      },
      onEnd: () => done(),
    }).then((made) => {
      scene = made;
      if (gone) made.stop();
    }, giveUp);

    const skip = () => (scene ? scene.skip() : giveUp());
    function onKey(event: KeyboardEvent) {
      if (box.style.pointerEvents === "none") return;
      if (event.key !== "Escape" && event.key !== "Enter") return;
      // Enter must not press the button behind the layer, also when it is still held from sending.
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) skip();
    }
    let pressed = { x: 0, y: 0 };
    function onDown(event: PointerEvent) {
      pressed = { x: event.clientX, y: event.clientY };
      if (scene?.grab(event)) box.setPointerCapture(event.pointerId);
    }
    // On click and not earlier, or the same tap would also press the page behind the layer.
    function onClick(event: MouseEvent) {
      const { x, y } = pressed;
      // Further than a tap is turning the ornament.
      if (Math.hypot(event.clientX - x, event.clientY - y) < 8) skip();
    }
    const onUp = (event: PointerEvent) => scene?.release(event);
    const listening = new AbortController();
    const { signal } = listening;
    canvas.addEventListener("webglcontextlost", giveUp, { signal });
    document.addEventListener("keydown", onKey, { signal, capture: true });
    box.addEventListener("pointerdown", onDown, { signal });
    box.addEventListener("mousedown", (event) => event.preventDefault(), {
      signal, // keeps the focus where it is
    });
    box.addEventListener("click", onClick, { signal });
    box.addEventListener("pointermove", (event) => scene?.drag(event), {
      signal,
    });
    box.addEventListener("pointerup", onUp, { signal });
    box.addEventListener("pointercancel", onUp, { signal });
    const timer = setTimeout(giveUp, AT_MOST);

    return () => {
      gone = true;
      clearTimeout(timer);
      listening.abort();
      scene?.stop();
      canvas.remove();
    };
  }, [id, audience]);

  return createPortal(
    <div ref={layer} aria-hidden className={styles.flight}>
      <div ref={veil} className={styles.veil} />
    </div>,
    document.body,
  );
}
