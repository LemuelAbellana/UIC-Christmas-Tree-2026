"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CloudBand } from "@/components/shared/Clouds";
import { Dialog } from "@/components/shared/Dialog";
import { Pending } from "@/components/shared/Pending";
import { prefersStill } from "@/components/three/stage";
import { AUDIENCES, type Audience } from "@/lib/audience";
import type { PlacedOrnament } from "@/lib/tree/messages";
import { stepsTo, TREE } from "@/lib/tree/spots";
import { HangForm } from "./HangForm";
import { OrnamentFlight } from "./OrnamentFlight";
import { TreeDrawing } from "./TreeDrawing";
import styles from "./tree.module.css";

const PLACES: Record<number, string> = {
  [-1]: "left",
  0: "center",
  1: "right",
};

/** A carousel of trees: one in the center and one behind it on each side. Below it, the buttons. */
export function TreeStage({
  trees: total,
  center: start,
  wanted,
  ornaments,
  left,
}: {
  trees: number;
  center: number;
  wanted?: number;
  ornaments: PlacedOrnament[];
  left: number;
}) {
  const router = useRouter();
  const [center, setCenter] = useState(start); // counted from 0, like an ornament's tree
  const [formOpen, setFormOpen] = useState(false);
  // x and y: top center of the open ornament, measured inside the stage.
  const [open, setOpen] = useState<{ id: number; x: number; y: number }>();
  // The ornament that glows. "flew": its 3D twin just landed on it.
  const [fresh, setFresh] = useState<{ id: number; flew: boolean }>();
  const freshId = fresh?.id ?? null;
  // The new ornament while its 3D twin is still on the way
  const [flight, setFlight] = useState<{ id: number; audience: Audience }>();
  const canFly = useRef(false);
  const stage = useRef<HTMLDivElement>(null);
  const trees = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const openId = open?.id;

  const grab = useRef<number>(undefined); // where the finger or mouse went down
  const swiped = useRef(false);

  // The bubble was placed for the old width.
  useEffect(() => {
    let width = innerWidth;
    function onResize() {
      if (innerWidth === width) return; // a phone's address bar only changes the height
      width = innerWidth;
      setOpen(undefined);
    }
    addEventListener("resize", onResize);
    // Back and Forward: the tree of that address, not the one in the center now.
    function onBack() {
      const tree = Number(new URLSearchParams(location.search).get("tree"));
      if (tree) setCenter(tree - 1);
    }
    addEventListener("popstate", onBack);
    return () => {
      removeEventListener("resize", onResize);
      removeEventListener("popstate", onBack);
    };
  }, []);

  /** Brings a tree to the center at once, while its new neighbors load. */
  function show(tree: number) {
    setOpen(undefined);
    setCenter(tree);
    router.replace(`/?tree=${tree + 1}`, { scroll: false });
  }
  const previous = (center - 1 + total) % total;
  const next = (center + 1) % total;

  function drag(x: number) {
    if (grab.current === undefined) return;
    const moved = x - grab.current;
    if (Math.abs(moved) > 8) swiped.current = true;
    if (!swiped.current) return;
    trees.current!.style.transition = "none";
    trees.current!.style.translate = `${moved / 3}px`;
  }
  function drop(x?: number) {
    if (grab.current === undefined) return;
    const moved = x === undefined ? 0 : x - grab.current;
    grab.current = undefined;
    trees.current!.style.transition = trees.current!.style.translate = "";
    if (Math.abs(moved) > 40) show(moved < 0 ? next : previous);
  }

  // The refreshed trees can arrive a moment after the answer, so wait for the ornament itself.
  // This runs when the 3D one starts, so everything is in place by the time it lands.
  const newId = flight?.id ?? freshId;
  const newOne = ornaments.find((ornament) => ornament.id === newId);
  const newIsUp = newOne !== undefined;
  const newY = newOne?.spot[1];

  // The page updates itself. When so many new trees came that the one in the center is no longer
  // loaded with its neighbors, go to the newest ones.
  const [lastStart, setLastStart] = useState(start);
  if (lastStart !== start) {
    setLastStart(start);
    if (wanted === undefined && Math.abs(stepsTo(center, start, total)) > 1) {
      setOpen(undefined);
      setCenter(start);
    }
  }
  // Its tree comes to the center, once.
  const [broughtId, setBroughtId] = useState<number>();
  if (newOne && broughtId !== newOne.id) {
    setBroughtId(newOne.id);
    setCenter(newOne.tree);
  }
  // "Tree" in the menu goes from "/?tree=3" back to the newest trees.
  const [lastWanted, setLastWanted] = useState(wanted);
  if (lastWanted !== wanted) {
    setLastWanted(wanted);
    if (wanted === undefined) setCenter(newOne?.tree ?? start);
  }

  useEffect(() => {
    if (newY === undefined) return;
    // Measured on the stage, because the tree itself may still be turning.
    const box = stage.current!.getBoundingClientRect();
    const y = box.top + (newY / TREE.height) * box.height;
    // 120: the floating top bar and some air. 200: the notice, and the bottom bar on phones.
    if (y < 120 || y > innerHeight - 200)
      scrollBy({ top: y - innerHeight / 2 });
  }, [newId, newY]);

  // After the last ornament the button that had focus is gone.
  useEffect(() => {
    if (newIsUp && freshId !== null && document.activeElement === document.body)
      document
        .getElementById(`ornament-${freshId}`)
        ?.focus({ preventScroll: true });
  }, [freshId, newIsUp]);

  // Let the glow and the notice go.
  useEffect(() => {
    if (freshId === null) return;
    const timer = setTimeout(() => setFresh(undefined), 5000);
    return () => clearTimeout(timer);
  }, [freshId]);

  useEffect(() => {
    if (openId === undefined) return;
    bubble.current?.focus({ preventScroll: true });
    bubble.current?.scrollIntoView({ block: "nearest" });

    function close() {
      // Give focus back, unless the visitor already moved on to something else.
      const focused = document.activeElement;
      if (focused === document.body || bubble.current?.contains(focused))
        document
          .getElementById(`ornament-${openId}`)
          ?.focus({ preventScroll: true });
      setOpen(undefined);
    }
    function onKey(event: KeyboardEvent) {
      // The bubble is last in the page, so Tab goes on from its ornament instead.
      const inBubble = bubble.current?.contains(document.activeElement);
      if (event.key === "Escape" || (event.key === "Tab" && inBubble)) close();
    }
    // "pointerup" does not fire after a swipe, so scrolling keeps the bubble open.
    function onTap(event: PointerEvent) {
      const target = event.target as Element;
      if (bubble.current?.contains(target)) return;
      if (stage.current?.contains(target.closest("button"))) return;
      close();
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerup", onTap);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerup", onTap);
    };
  }, [openId]);

  // Tree by tree and top to bottom, so the Tab key walks down each tree.
  const placed = [...ornaments].sort((a, b) => a.spot[1] - b.spot[1]);
  const opened = ornaments.find((ornament) => ornament.id === openId);
  const openedTo = AUDIENCES.find((a) => a.id === opened?.audience);

  return (
    <>
      <div ref={stage} className={`${styles.stage} mt-6`}>
        <div
          ref={trees}
          className={styles.trees}
          onPointerDown={(event) => {
            swiped.current = false;
            if (event.isPrimary && event.button === 0)
              grab.current = event.clientX;
          }}
          onPointerMove={(event) => event.isPrimary && drag(event.clientX)}
          onPointerUp={(event) => event.isPrimary && drop(event.clientX)}
          onPointerLeave={(event) => event.isPrimary && drop(event.clientX)}
          onPointerCancel={(event) => event.isPrimary && drop()}
          onClickCapture={(event) => {
            // The end of a swipe is not a tap. Keyboard "clicks" have detail 0.
            if (swiped.current && event.detail > 0) event.stopPropagation();
          }}
        >
          {/* Always in the same order, or the browser would cut the movement short. */}
          {Array.from({ length: total }, (_, tree) => tree)
            .filter((tree) => Math.abs(stepsTo(tree, center, total)) <= 2)
            .map((tree) => {
              const place = PLACES[stepsTo(tree, center, total)] ?? "back";
              return (
                <div
                  key={tree}
                  role="group"
                  aria-label={`Tree ${tree + 1}`}
                  tabIndex={-1}
                  data-place={place}
                  className={styles.tree}
                >
                  <div inert={place !== "center"}>
                    <TreeDrawing id={`tree-${tree}`} />
                    <div className={styles.ornaments}>
                      {placed
                        .filter((ornament) => ornament.tree === tree)
                        .map(({ id, audience, spot: [x, y] }) => {
                          const to = AUDIENCES.find((a) => a.id === audience)!;
                          return (
                            <button
                              key={id}
                              type="button"
                              id={`ornament-${id}`}
                              aria-label={`Message to ${to.label}`}
                              aria-expanded={openId === id}
                              className={`${styles.ornament} ${newId !== id ? "" : freshId !== id ? styles.waiting : fresh?.flew ? `${styles.fresh} ${styles.landed}` : styles.fresh}`}
                              style={
                                {
                                  left: `${(x / TREE.width) * 100}%`,
                                  top: `${(y / TREE.height) * 100}%`,
                                  "--ball": to.color,
                                } as React.CSSProperties
                              }
                              onClick={(event) => {
                                if (openId === id) return setOpen(undefined);
                                // "offset" sizes ignore the turning, so a quick tap is right too.
                                const ball = event.currentTarget;
                                const tree = ball.offsetParent as HTMLElement;
                                setOpen({
                                  id,
                                  x: tree.offsetLeft + ball.offsetLeft,
                                  y: ball.offsetTop - ball.offsetHeight / 2,
                                });
                              }}
                            >
                              <span
                                className={styles.ball}
                                data-for={audience}
                              />
                            </button>
                          );
                        })}
                    </div>
                  </div>
                  {(place === "left" || place === "right") && (
                    <button
                      type="button"
                      aria-label={`Show tree ${tree + 1}`}
                      className={styles.bring}
                      onClick={(event) => {
                        // This button goes away, so its tree takes the focus.
                        event.currentTarget.parentElement!.focus({
                          preventScroll: true,
                        });
                        show(tree);
                      }}
                    />
                  )}
                </div>
              );
            })}
        </div>

        {/* Outside the trees, so it stays put while they move. */}
        {open && opened && openedTo && (
          <div
            key={open.id}
            style={
              {
                "--x": `${open.x}px`,
                "--y": `${open.y}px`,
              } as React.CSSProperties
            }
          >
            <div
              ref={bubble}
              role="group"
              aria-label={`Message to ${openedTo.label}`}
              tabIndex={-1}
              className={`card ${styles.bubble} flex flex-col items-start gap-2 p-4 outline-none`}
            >
              <p className="border-line flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-semibold">
                <span
                  aria-hidden
                  className="border-muted size-3 rounded-full border"
                  style={{ background: openedTo.color }}
                />
                To {openedTo.label}
              </p>
              <p className="w-full break-words whitespace-pre-line">
                {opened.body}
              </p>
              <p className="text-muted w-full break-words">
                — {opened.name ?? "Anonymous"}
              </p>
            </div>
            <span aria-hidden className={styles.tail} />
          </div>
        )}
      </div>

      {/* Behind the trees, so a drifting cloud never covers an ornament. */}
      <CloudBand
        fade
        className="-z-10 -mt-44 sm:-mt-68 min-[77.5rem]:-mt-80 min-[87.5rem]:-mt-[calc(24vw+2rem)] min-[87.5rem]:h-[24vw]"
      />

      <div className="relative z-10 mt-6 flex min-h-11 flex-wrap items-center justify-center gap-x-2.5 gap-y-4 px-4">
        {left > 0 ? (
          <button
            type="button"
            className="btn btn-primary max-sm:px-3 max-sm:text-[13px]"
            onClick={() => {
              setOpen(undefined);
              setFormOpen(true);
              // Download the 3D part while they write. If it is not here in time, we go without it.
              if (!prefersStill())
                import("three").then(
                  () => (canFly.current = true),
                  () => {},
                );
            }}
          >
            Hang an Ornament
          </button>
        ) : (
          <p className="px-2 font-semibold">
            Both your ornaments are up. Thank you!
          </p>
        )}
        <Link
          href="/messages"
          className="btn btn-outline has-data-pending:opacity-60 max-sm:px-3 max-sm:text-[13px]"
        >
          Read all messages
          <Pending />
        </Link>
        <div
          role="group"
          aria-label="Turn the trees"
          className="bg-cloud shadow-soft flex items-center gap-2 rounded-full p-1.5 sm:gap-4"
        >
          <TurnButton label="Previous tree" onClick={() => show(previous)} />
          <p
            aria-live="polite"
            className="min-w-20 text-center leading-tight sm:min-w-28"
          >
            <span className="font-display text-crimson block text-lg sm:text-xl">
              Tree {center + 1}
            </span>{" "}
            <span className="text-sm font-semibold">of {total}</span>
          </p>
          <TurnButton label="Next tree" onClick={() => show(next)} />
        </div>
      </div>

      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        label="Hang an ornament"
      >
        <HangForm
          ornamentsLeft={left}
          onFailed={() => setFormOpen(true)}
          onHung={(id, audience) => {
            setFormOpen(false);
            // A new ornament always hangs on one of the newest trees.
            if (location.search) router.replace("/", { scroll: false });
            const fly = canFly.current && !prefersStill();
            setFlight(fly ? { id, audience } : undefined);
            setFresh(fly ? undefined : { id, flew: false });
          }}
        />
      </Dialog>

      {flight && (
        <OrnamentFlight
          key={flight.id}
          {...flight}
          onLand={() => setFresh({ id: flight.id, flew: true })}
          onDone={() => setFlight(undefined)}
        />
      )}

      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 bottom-[calc(var(--bar-space)+1.5rem)] z-50 flex justify-center"
      >
        {freshId !== null && (
          <p
            key={freshId}
            className={`card ${styles.notice} px-5 py-3 font-semibold`}
          >
            Your ornament is on the tree 🎄
          </p>
        )}
      </div>
    </>
  );
}

function TurnButton({
  label,
  onClick,
}: {
  label: "Previous tree" | "Next tree";
  onClick: () => void;
}) {
  const back = label === "Previous tree";
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`btn ${back ? "bg-butter-deep" : "bg-coral flex-row-reverse"} text-ink min-h-12 gap-1 px-3 hover:brightness-95 active:brightness-90 sm:px-5`}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-5 fill-none stroke-current stroke-3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={back ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
      </svg>
      {back ? "Prev" : "Next"}
    </button>
  );
}
