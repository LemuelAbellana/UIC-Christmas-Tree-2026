import { expect, it } from "vitest";
import { numbersOn, placeOf, SPOTS, stepsTo, treesFor } from "./spots";

it("gives 2000 ornaments a place of their own, on trees without a hole", () => {
  const places = Array.from({ length: 2000 }, (_, i) => placeOf(i));
  expect(new Set(places.map((p) => `${p.tree}:${p.spot}`)).size).toBe(2000);
  expect(treesFor(2000)).toBe(34);
  for (let tree = 0; tree < 33; tree++)
    expect(places.filter((p) => p.tree === tree)).toHaveLength(SPOTS.length);
});

it("starts with three trees that take turns, and adds one when the last is full", () => {
  expect([0, 1, 2, 3].map((n) => placeOf(n).tree)).toEqual([0, 1, 2, 0]);
  expect([0, 180, 181, 240, 241].map(treesFor)).toEqual([3, 3, 4, 4, 5]);
  expect([179, 180, 239, 240].map((n) => placeOf(n).tree)).toEqual([
    2, 3, 3, 4,
  ]);
});

it("knows which ornaments hang on a tree", () => {
  for (let tree = 0; tree < 34; tree++)
    expect(numbersOn(tree).map((n) => placeOf(n).tree)).toEqual(
      SPOTS.map(() => tree),
    );
});

it("goes around the circle the short way", () => {
  expect([0, 1, 2].map((to) => stepsTo(to, 0, 3))).toEqual([0, 1, -1]);
  expect([0, 1, 2, 3].map((to) => stepsTo(to, 3, 4))).toEqual([1, 2, -1, 0]);
  expect([32, 33, 1].map((to) => stepsTo(to, 0, 34))).toEqual([-2, -1, 1]);
});

it("starts each of 60 trees at a different spot", () => {
  const first = Array.from(
    { length: 60 },
    (_, tree) => placeOf(numbersOn(tree)[0]).spot,
  );
  expect(new Set(first).size).toBe(60);
});

it("keeps every pair of tap areas apart", () => {
  const gaps = SPOTS.flatMap(([x, y], i) =>
    SPOTS.slice(i + 1).map(([x2, y2]) => Math.hypot(x - x2, y - y2)),
  );
  expect(Math.min(...gaps)).toBeGreaterThanOrEqual(47.2);
});
