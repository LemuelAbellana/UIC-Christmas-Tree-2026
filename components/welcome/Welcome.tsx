"use client";

import { useEffect, useRef, useState } from "react";
import { FloatingCloud } from "@/components/shared/Clouds";
import { prefersStill } from "@/components/three/stage";
import { continueFrom } from "@/lib/page";
import { createGlobe, ENTER_MS, type Globe } from "./globe";
import { StillGlobe } from "./StillGlobe";
import styles from "./welcome.module.css";

// Runs while the browser reads the page, before anything is painted: a new visitor never sees
// the page first, and a returning one never sees the welcome.
// Enter and Esc then close the dialog by themselves, even before React has loaded.
const OPEN_ONCE = `try{if(!sessionStorage.getItem("welcomed")){let d=document.getElementById("welcome");d.addEventListener("close",()=>sessionStorage.setItem("welcomed","1"));d.showModal()}}catch{}`;

/** The full-screen welcome with a 3D snow globe, once per visit. */
export function Welcome() {
  const dialog = useRef<HTMLDialogElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const globe = useRef<Globe>(null);
  const [is3D, setIs3D] = useState(false);
  const [entering, setEntering] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!dialog.current?.open) return;
    // A link to a section ("/#our-2026") takes the focus away from the open dialog.
    if (!dialog.current.contains(document.activeElement))
      dialog.current.querySelector("button")!.focus();
    if (prefersStill()) return;
    let left = false;
    // If the phone takes the 3D away, the picture comes back.
    canvas.current!.addEventListener("webglcontextlost", () => setIs3D(false));
    createGlobe(canvas.current!, slot.current!)
      .then((made) => {
        if (left || !dialog.current?.open) return made.stop();
        globe.current = made;
        setIs3D(true);
      })
      .catch(() => {}); // No 3D here: the picture stays.
    return () => {
      left = true;
      globe.current?.stop();
      globe.current = null;
    };
  }, []);

  function enter() {
    if (entering) return;
    if (prefersStill()) return dialog.current?.close();
    setEntering(true);
    globe.current?.enter();
    dialog
      .current!.animate(
        { opacity: [1, 1, 0], offset: [0, 0.45, 1] },
        { duration: ENTER_MS, fill: "forwards" },
      )
      .finished.then(() => dialog.current?.close());
  }

  function leave() {
    globe.current?.stop();
    globe.current = null;
    setDone(true);
    // Keyboard and screen reader users continue at the section in the link, or at the start of the page.
    continueFrom(
      document.getElementById(location.hash.slice(1)) ??
        document.querySelector("main")!,
    );
  }

  if (done) return null;
  return (
    <>
      <dialog
        ref={dialog}
        id="welcome"
        aria-labelledby="welcome-title"
        suppressHydrationWarning
        data-entering={entering || undefined}
        data-3d={is3D || undefined}
        className={styles.welcome}
        onCancel={(event) => {
          event.preventDefault();
          enter();
        }}
        onClose={leave}
      >
        <FloatingCloud className="top-[23%] -left-12 w-32 sm:top-[27%] sm:left-[4%] sm:w-72" />
        <FloatingCloud className="top-[25%] -right-14 w-36 sm:top-[45%] sm:right-[5%] sm:w-60" />
        <div className={`${styles.words} pt-[max(1.5rem,5dvh)]`}>
          <p className="text-base font-semibold sm:text-lg">
            Praised be Jesus and Mary!
          </p>
          <h2
            id="welcome-title"
            className="font-display text-crimson mt-2 text-[min(15vw,4rem,11dvh)] leading-none font-normal tracking-tight text-balance sm:text-[min(5.5rem,11dvh)]"
          >
            Welcome to UIC 2026
          </h2>
        </div>
        <div ref={slot} aria-hidden className={styles.slot}>
          <FloatingCloud className={styles.nest} />
          <div className={styles.picture}>
            <StillGlobe />
          </div>
        </div>
        <canvas ref={canvas} aria-hidden className={styles.canvas} />
        <form
          method="dialog"
          className={`${styles.words} pb-[max(1.5rem,5dvh)]`}
          onSubmit={(event) => {
            event.preventDefault();
            enter();
          }}
        >
          <p className={`mb-3 text-base ${is3D ? "" : "invisible"}`}>
            Drag to spin, tap for snow
          </p>
          <button className="btn btn-primary min-w-44">Enter</button>
        </form>
      </dialog>
      {/* Only the copy in the server's HTML may run; React complains about the others. */}
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: OPEN_ONCE }}
      />
    </>
  );
}
