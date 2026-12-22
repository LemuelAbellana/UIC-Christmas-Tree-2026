import { describe, expect, it } from "vitest";
import { cropBox } from "./crop";
import { attendeeLabel, layoutFor, monthAfter, monthInManila } from "./months";

describe("cropBox", () => {
  it("cuts the top and bottom of a tall photo around the focus", () => {
    const size = { left: 0, width: 4000, height: 2500 };
    expect(cropBox(4000, 3000, "50% 0%")).toEqual({ ...size, top: 0 });
    expect(cropBox(4000, 3000, "50% 38%")).toEqual({ ...size, top: 190 });
    expect(cropBox(4000, 3000, "50% 100%")).toEqual({ ...size, top: 500 });
  });
  it("cuts the sides of a wide photo", () => {
    expect(cropBox(2000, 1000, "25% 0%")).toEqual({
      left: 100,
      top: 0,
      width: 1600,
      height: 1000,
    });
  });
  it("refuses a focus it cannot read", () => {
    expect(() => cropBox(4000, 3000, "top")).toThrow();
    expect(() => cropBox(4000, 3000, "50% 138%")).toThrow();
  });
});

it("uses the month in the Philippines, not in London", () => {
  expect(monthInManila(new Date("2026-08-31T15:59:00Z"))).toBe(8);
  expect(monthInManila(new Date("2026-08-31T16:00:00Z"))).toBe(9);
});

it("goes round the year in both directions", () => {
  expect([monthAfter(12, 1), monthAfter(1, -1), monthAfter(6, 1)]).toEqual([
    1, 12, 7,
  ]);
});

it("picks a layout without holes", () => {
  expect([1, 2, 3, 4, 5, 6].map(layoutFor)).toEqual([
    "feature",
    "pairs",
    "threes",
    "pairs",
    "threes",
    "threes",
  ]);
});

it("words the count correctly", () => {
  expect([1, 24].map(attendeeLabel)).toEqual(["1 was there", "24 were there"]);
});
