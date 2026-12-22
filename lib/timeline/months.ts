export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** 1 to 12, by the clock in the Philippines. */
export function monthInManila(date = new Date()): number {
  return Number(
    new Intl.DateTimeFormat("en", {
      timeZone: "Asia/Manila",
      month: "numeric",
    }).format(date),
  );
}

/** Goes round: the month after December is January. */
export function monthAfter(month: number, steps: 1 | -1): number {
  return ((month - 1 + steps + 12) % 12) + 1;
}

export function attendeeLabel(count: number): string {
  return count === 1 ? "1 was there" : `${count} were there`;
}

/** Picked so a row never has a hole: 1 is a feature, 2 and 4 sit in pairs, the rest in rows of three. */
export function layoutFor(events: number): "feature" | "pairs" | "threes" {
  if (events === 1) return "feature";
  return events === 2 || events === 4 ? "pairs" : "threes";
}
