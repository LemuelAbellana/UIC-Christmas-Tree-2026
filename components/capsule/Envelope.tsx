"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { FloatingCloud } from "@/components/shared/Clouds";
import { startJingle, stopJingle } from "@/components/shared/Jingle";
import { prefersStill } from "@/components/three/stage";
import { sealGoal } from "@/lib/capsule/actions";
import { GOAL_MAX } from "@/lib/capsule/goal";
import { countChars, NAME_MAX } from "@/lib/submission";
import styles from "./Envelope.module.css";
import { flyAway } from "./paper-plane";

/** Downloads three.js early. True once it is here, false if it fails or takes too long. */
function threeIsReady(): Promise<boolean> {
  if (prefersStill()) return Promise.resolve(false);
  return Promise.race([
    import("three").then(
      () => true,
      () => false,
    ),
    new Promise<boolean>((resolve) => setTimeout(resolve, 1500, false)),
  ]);
}

export function Envelope({ count }: { count: number }) {
  const [body, setBody] = useState("");
  const [name, setName] = useState("");
  const [sealed, setSealed] = useState(false);
  const [flying, setFlying] = useState(false);
  const sky = useRef<HTMLCanvasElement>(null);
  const envelope = useRef<HTMLDivElement>(null);
  const goalBox = useRef<HTMLTextAreaElement>(null);
  const againButton = useRef<HTMLButtonElement>(null);

  /** The paper plane. The goal is already saved, so any problem here only skips it. */
  async function foldGoal(goal: string) {
    if (!(await threeIsReady()) || !envelope.current) return;
    try {
      flushSync(() => setFlying(true));
      await flyAway(
        sky.current!,
        goal.trim(),
        envelope.current.getBoundingClientRect(),
      );
      stopJingle(); // a tap can end the flight early, and then there is nothing to swoosh
    } catch (error) {
      console.warn("Skipped the paper plane", error);
    } finally {
      setFlying(false);
    }
  }

  const [error, submit, pending] = useActionState(
    async (_previous: string, form: FormData) => {
      try {
        const result = await sealGoal(form);
        if (!result.ok) {
          stopJingle();
          return result.error;
        }
      } catch {
        stopJingle();
        return "The connection dropped, so your goal may or may not be sealed. Look in All Goals before you try again.";
      }
      await foldGoal(form.get("body") as string);
      setBody("");
      setName("");
      setSealed(true);
      return "";
    },
    "",
  );

  useEffect(() => {
    if (!sealed) return;
    againButton.current?.focus({ preventScroll: true });
    // On a phone the flap is above the screen by now, so bring it back into view.
    envelope.current?.scrollIntoView();
  }, [sealed]);

  function writeAnother() {
    flushSync(() => setSealed(false)); // the box must be visible before it can take focus
    goalBox.current?.focus();
  }

  const length = countChars(body.trim());

  return (
    <div
      ref={envelope}
      className={`${styles.envelope} ${sealed ? styles.sealed : ""}`}
    >
      <div className={styles.flap}>
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none">
          <path className={styles.paper} d="M0 100 50 0l50 100Z" />
          <path className={styles.lining} d="M9 100 50 18l41 82Z" />
        </svg>
      </div>
      <WaxSeal />
      {flying &&
        createPortal(
          <div aria-hidden className={styles.sky}>
            <FloatingCloud className="top-[9%] -left-[10%] w-[min(55vw,24rem)]" />
            <canvas ref={sky} />
            <FloatingCloud className="top-[15%] -right-[18%] w-[min(55vw,30rem)] sm:-right-[8%]" />
          </div>,
          document.body,
        )}

      <div className={`card ${styles.body}`}>
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className={styles.folds}
        >
          <path d="M0 100 50 48l50 52" />
        </svg>

        <p className={`text-berry text-lg font-semibold ${styles.count}`}>
          <span className="text-crimson font-display block text-7xl leading-none">
            {count}
          </span>
          {count === 1 ? "goal" : "goals"} in the capsule
        </p>

        <div className={styles.stack}>
          <div className={styles.done}>
            <div role="status">
              {sealed && (
                <>
                  <p className="font-display text-crimson text-3xl">
                    Your goal is sealed
                  </p>
                  <p className="text-berry mt-2 mb-5 text-lg">
                    It is in the capsule now. Good luck!
                  </p>
                </>
              )}
            </div>
            {sealed && (
              <button
                ref={againButton}
                type="button"
                onClick={writeAnother}
                className="btn btn-primary"
              >
                Write another goal
              </button>
            )}
          </div>

          {/* Not in the action: iPhones allow sound only directly in the tap. Empty or pending never gets here, the button is disabled. */}
          <form
            action={submit}
            onSubmit={() => startJingle("seal")}
            className={styles.form}
          >
            <div className="flex items-baseline justify-between gap-3">
              <label
                htmlFor="goal-body"
                className="font-display text-crimson text-xl sm:text-2xl"
              >
                Your goal for next year
              </label>
              <span
                id="goal-counter"
                className={`text-sm tabular-nums ${length > GOAL_MAX ? "text-crimson font-semibold" : "text-muted"}`}
              >
                {length} / {GOAL_MAX}
              </span>
            </div>
            <textarea
              ref={goalBox}
              id="goal-body"
              name="body"
              rows={5}
              value={body}
              onChange={(event) => {
                if (!body) void threeIsReady();
                setBody(event.target.value);
              }}
              aria-describedby="goal-counter"
              className="field font-hand text-green-deep mt-2 block resize-none text-2xl leading-8"
            />
            <label
              htmlFor="goal-name"
              className="font-display text-crimson mt-5 block text-xl sm:text-2xl"
            >
              Your name (optional)
            </label>
            <input
              id="goal-name"
              name="name"
              maxLength={NAME_MAX}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="field font-hand text-green-deep mt-2 text-2xl"
            />
            <p className="text-muted mt-5 text-center">
              Everyone can read this. Leave your name blank to stay anonymous.
            </p>
            <p
              role="alert"
              className="text-crimson mt-2 text-center font-semibold empty:hidden"
            >
              {error}
            </p>
            <button
              disabled={length === 0 || pending}
              className="btn btn-primary mx-auto mt-4 flex min-w-40"
            >
              {pending ? "Sealing…" : "Seal it"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function WaxSeal() {
  return (
    <svg aria-hidden viewBox="0 0 100 100" className={styles.seal}>
      <path
        fill="var(--color-crimson)"
        d="M50 3c9-1 14 5 22 8s16 6 19 14 0 14 3 22 5 14 1 22-12 10-18 16-11 12-20 12-14-4-22-5-18 0-24-7-4-15-6-23-5-15-1-23 11-10 16-16S38 4 50 3Z"
      />
      <circle
        cx="50"
        cy="50"
        r="32"
        fill="none"
        stroke="var(--color-berry)"
        strokeWidth="3"
      />
      <path
        fill="none"
        stroke="var(--color-coral)"
        strokeWidth="3"
        strokeLinecap="round"
        d="M14 38c3-9 9-15 17-19"
      />
      <path
        fill="var(--color-cloud)"
        d="m50 28 6.500 14 15.300 1.900-11.300 10.500 2.900 15.100L50 62l-13.400 7.500 2.900-15.100-11.300-10.500 15.300-1.900Z"
      />
    </svg>
  );
}
