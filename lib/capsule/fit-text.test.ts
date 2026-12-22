import { expect, it } from "vitest";
import { fitText } from "./fit-text";

// Every letter is half as wide as it is tall.
const measure = (text: string, size: number) => ([...text].length * size) / 2;
const fit = (text: string) =>
  fitText(
    text,
    measure,
    { width: 100, height: 80 },
    { max: 40, min: 20, lineHeight: 1 },
  );

it("keeps a short goal big and shrinks a longer one", () => {
  expect(fit("Swim")).toEqual({ size: 40, lines: ["Swim"] });
  const longer = fit("Learn to swim well");
  expect(longer.size).toBeLessThan(40);
  expect(longer.lines.join(" ")).toBe("Learn to swim well");
});

it("cuts a very long goal, or one endless word, with an ellipsis", () => {
  for (const text of ["swim every day ".repeat(30).trim(), "a".repeat(500)]) {
    const { size, lines } = fit(text);
    expect(size).toBe(20);
    expect(lines).toHaveLength(4);
    expect(lines[3].endsWith("…")).toBe(true);
    for (const line of lines)
      expect(measure(line, size)).toBeLessThanOrEqual(100);
  }
});
