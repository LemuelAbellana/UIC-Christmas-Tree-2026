"use client";

import { useEffect, useRef } from "react";
import { isKeyboardOpen } from "@/lib/page";

/** White pop-up card. Closes with Esc, the X button, or a tap outside. */
export function Dialog({
  open,
  onClose,
  label,
  wide = false,
  className = "",
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  wide?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) {
      dialog?.showModal();
      dialog?.focus(); // the card itself, or the X would start with a ring around it
    }
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  // Phones lay the keyboard over the page, so lift the card above it and let it scroll in what is left.
  useEffect(() => {
    const seen = window.visualViewport;
    if (!open || !seen) return;
    function fit() {
      const { style } = ref.current!;
      const typing = isKeyboardOpen();
      const covered =
        document.documentElement.clientHeight - seen!.height - seen!.offsetTop;
      style.marginBottom = typing ? `${covered}px` : "";
      style.maxHeight = typing ? `${seen!.height - 8}px` : "";
    }
    function onResize() {
      fit();
      // The card just got shorter, so bring the box being typed in back into view.
      if (isKeyboardOpen())
        document.activeElement?.scrollIntoView({ block: "nearest" });
    }
    onResize();
    seen.addEventListener("resize", onResize);
    seen.addEventListener("scroll", fit);
    return () => {
      seen.removeEventListener("resize", onResize);
      seen.removeEventListener("scroll", fit);
    };
  }, [open]);

  // Not the built-in closedby="any": Safari lacks it. The press must also start outside,
  // so selecting text and letting go outside the card does not close it.
  function isOutside(event: React.MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return false;
    const box = event.currentTarget.getBoundingClientRect();
    return (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    );
  }

  return (
    <dialog
      ref={ref}
      aria-label={label}
      tabIndex={-1}
      onClose={onClose}
      onPointerDown={(event) => {
        pressedOutside.current = isOutside(event);
      }}
      onClick={(event) => {
        if (pressedOutside.current && isOutside(event)) ref.current?.close();
      }}
      className={`dialog ${wide ? "dialog-wide" : ""} ${className}`}
    >
      <button
        type="button"
        aria-label="Close"
        onClick={() => ref.current?.close()}
        className="bg-blush text-crimson hover:bg-blush-deep active:bg-peach absolute top-3 right-3 z-10 grid size-11 touch-manipulation place-items-center rounded-full"
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-5 fill-none stroke-current stroke-3"
          strokeLinecap="round"
        >
          <path d="M5 5l14 14M19 5 5 19" />
        </svg>
      </button>
      {children}
    </dialog>
  );
}
