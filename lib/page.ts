/** The next Tab press and the screen reader go on from here, without moving the page. */
export function continueFrom(target: HTMLElement) {
  target.tabIndex = -1;
  target.style.outline = "none";
  target.focus({ preventScroll: true });
  target.addEventListener(
    "blur",
    () => {
      target.removeAttribute("tabindex");
      target.style.outline = "";
    },
    { once: true },
  );
}

/** True while a phone's on-screen keyboard covers part of the page. */
export function isKeyboardOpen(): boolean {
  const seen = window.visualViewport;
  // Small differences are the address bar, and a scale is someone zooming in.
  return (
    !!seen &&
    seen.scale === 1 &&
    document.documentElement.clientHeight - seen.height > 120
  );
}
