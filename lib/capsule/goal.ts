export const GOAL_MAX = 500;

/** Reads "?before=123" from the address. Anything that is not a goal id means "start at the newest". */
export function readBefore(
  value: string | string[] | undefined,
): string | null {
  return typeof value === "string" && /^\d{1,18}$/.test(value) ? value : null;
}
