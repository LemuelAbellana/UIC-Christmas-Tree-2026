import { expect, it } from "vitest";
import { readBefore } from "./goal";

it("accepts only a goal id the database can hold", () => {
  expect(readBefore("123")).toBe("123");
  for (const bad of [undefined, "", "-1", "1.5", "abc", "9".repeat(19)])
    expect(readBefore(bad)).toBeNull();
  expect(readBefore(["1", "2"])).toBeNull();
});
