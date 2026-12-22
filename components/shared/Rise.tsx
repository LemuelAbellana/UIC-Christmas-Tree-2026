"use client";

import { useEffect } from "react";

/** Everything with the class "rise" fades in and glides up the first time it scrolls into view. */
export function Rise() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const waiting = new Map<Element, Animation>();
    const known = new WeakSet<Element>();
    const viewer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (!isIntersecting && boundingClientRect.bottom >= 0) {
          if (waiting.has(target)) continue;
          const animation = target.animate(
            [{ opacity: 0, translate: "0 3rem" }, {}],
            {
              duration: 700,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              fill: "backwards",
            },
          );
          animation.pause();
          waiting.set(target, animation);
        } else {
          // On screen from the start, or already scrolled past: simply there.
          if (isIntersecting) waiting.get(target)?.play();
          else waiting.get(target)?.cancel();
          waiting.delete(target);
          viewer.unobserve(target);
        }
      }
    });
    const watch = () => {
      for (const item of document.querySelectorAll(".rise"))
        if (!known.has(item)) {
          known.add(item);
          viewer.observe(item);
        }
    };
    watch();
    // Other pages and "Show more" bring new items.
    const arrivals = new MutationObserver(watch);
    arrivals.observe(document.body, { childList: true, subtree: true });
    return () => {
      arrivals.disconnect();
      viewer.disconnect();
      waiting.forEach((animation) => animation.cancel());
    };
  }, []);
  return null;
}
