/** The tree drawing's own units. Everything scales from these. */
export const TREE = { width: 400, height: 720 };

/**
 * Ornament centers [x, y], already in shuffled order so the first few spread over the whole tree.
 * They are at least 47.2 units apart: 44px on a 390px phone, so tap areas never overlap.
 * Changing the order or length moves every ornament, so leave it alone once people have posted.
 */
export const SPOTS: readonly (readonly [number, number])[] = [
  [237, 393.5],
  [330.8, 652],
  [85.3, 652],
  [224.9, 137.8],
  [109.6, 291.8],
  [193.5, 568.9],
  [213.4, 483.1],
  [198.9, 269.2],
  [313.3, 499.2],
  [97.2, 548.3],
  [110.3, 380.4],
  [139.3, 651.4],
  [290.2, 291.5],
  [149.1, 173.7],
  [324.5, 413],
  [142.7, 253.9],
  [275.3, 606],
  [254.4, 250.6],
  [241.1, 344],
  [122.1, 604.4],
  [203.4, 93.3],
  [351.5, 533.1],
  [236.1, 648.8],
  [45.7, 531.5],
  [302.8, 545.6],
  [29.8, 641.8],
  [117.4, 469.2],
  [276.9, 465.7],
  [322.6, 604.1],
  [248.7, 179.2],
  [258.3, 561.9],
  [165.9, 478.6],
  [195.1, 416.9],
  [280.1, 371],
  [176.9, 134],
  [157.1, 387.7],
  [141.2, 343.1],
  [188.9, 652.5],
  [200.8, 318.2],
  [267.8, 512.1],
  [198.9, 365.5],
  [198, 176.9],
  [377.1, 641.7],
  [74.8, 605.7],
  [81.8, 418.4],
  [283.4, 652.6],
  [235.8, 441.3],
  [144.7, 562.6],
  [130.5, 514.7],
  [170.9, 215.8],
  [218.2, 220],
  [277.4, 418.4],
  [149.3, 434.3],
  [223.8, 529.5],
  [226.9, 602.4],
  [243.1, 296.7],
  [157.6, 298.8],
  [169.2, 609.5],
  [82.9, 502.2],
  [176.7, 524.7],
];

/** The first three trees are always there. */
const START = 3;
const EACH = SPOTS.length;
const FIRST = START * EACH;

/** How many trees this many ornaments need: three to start with, then one more each time the last is full. */
export function treesFor(ornaments: number) {
  return START + Math.max(0, Math.ceil((ornaments - FIRST) / EACH));
}

/**
 * Where the ornament with this number hangs, counting from 0 in the order they were sent.
 * The first three trees take turns, so they fill up evenly. After that each new tree fills by itself.
 * Every tree starts at a different spot, so they never look like copies.
 */
export function placeOf(number: number) {
  const early = number < FIRST;
  const tree = early
    ? number % START
    : START + Math.floor((number - FIRST) / EACH);
  const turn = early ? Math.floor(number / START) : (number - FIRST) % EACH;
  return { tree, spot: SPOTS[(turn + tree * 23) % EACH] };
}

/** The numbers of all the ornaments that can hang on this tree. */
export function numbersOn(tree: number) {
  return Array.from({ length: EACH }, (_, i) =>
    tree < START ? tree + i * START : tree * EACH + i,
  );
}

/** How far tree `to` is from tree `from`, the short way around the circle. Negative is to the left. */
export function stepsTo(to: number, from: number, trees: number) {
  const right = (to - from + trees) % trees;
  return right > trees / 2 ? right - trees : right;
}
