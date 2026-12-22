import "server-only";
import { headers } from "next/headers";

export const SLOW_DOWN =
  "You just posted. Please wait about 30 seconds and try again.";
export const NETWORK_BUSY =
  "Many people on this network are posting right now. Please try again in a minute.";

const WINDOW_MS = 60_000;
/**
 * How many saves one address gets per minute. This generous because a whole campus on the same Wi-Fi shares one.
 * Votes count separately: people tap many events in a row, and that must not stop others from posting.
 */
export const LIMITS = { post: 300, vote: 1500 };
type Kind = keyof typeof LIMITS;

// shortcut: each server process counts by itself, count in the database if the site runs on several
const saves = new Map<string, number>();
let windowEnds = 0;

/** Counts one save of this kind. False when this address has none left until the window ends. */
export function countSave(kind: Kind, address: string, now: number): boolean {
  if (now >= windowEnds) {
    saves.clear(); // so it can't grow forever
    windowEnds = now + WINDOW_MS;
  }
  const key = `${kind} ${address}`;
  const count = (saves.get(key) ?? 0) + 1;
  saves.set(key, count);
  return count <= LIMITS[kind];
}

/** Counts this save. True if its network saved too much this minute. Every server action that saves must use this. */
export async function networkIsBusy(kind: Kind): Promise<boolean> {
  // The last address is the one our host's proxy adds. A visitor can fake the ones before it.
  const forwarded = (await headers()).get("x-forwarded-for");
  const address = forwarded?.split(",").at(-1)?.trim() ?? "unknown";
  return !countSave(kind, address, Date.now());
}
