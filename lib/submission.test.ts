import { describe, expect, it } from "vitest";
import { hasBadWord } from "./bad-words";
import { checkSubmission } from "./submission";

const form = (body: string, name = "") => {
  const data = new FormData();
  data.set("body", body);
  data.set("name", name);
  return data;
};
const limits = { min: 10, max: 200 };

describe("hasBadWord", () => {
  it.each([
    "you FUUUCK",
    "sh1t happens",
    "Putang  ina mo",
    "yawa ka",
    "g@go!",
    "putanginamo",
    "gagong tao",
    "sh!t",
    "bitches",
    "pisting",
    "fu\u200bck",
    "putang-ina",
  ])("blocks %s", (text) => expect(hasBadWord(text)).toBe(true));
  it.each([
    "my class assistant",
    "leche flan sa Pasko",
    "salamat kaayo, Ma'am",
    "Shitake",
    "Niger",
    "my cat kept puking",
    "Moby Dick",
    "taga Bugo",
    "room 7173",
    "Tang, ina ko",
    "utang ina ko",
    "Hi! Tita",
  ])("allows %s", (text) => expect(hasBadWord(text)).toBe(false));
});

describe("checkSubmission", () => {
  it("trims and turns an empty name into null", () => {
    expect(checkSubmission(form("  Thank you po!  ", "  "), limits)).toEqual({
      ok: true,
      body: "Thank you po!",
      name: null,
    });
  });
  it("counts an emoji as one character, like the database", () => {
    expect(checkSubmission(form("🎄".repeat(200)), limits).ok).toBe(true);
    expect(checkSubmission(form("🎄".repeat(201)), limits).ok).toBe(false);
  });
  it("removes direction-changing characters from the text", () => {
    expect(
      checkSubmission(form("Thank you \u202Eso \u2066much"), limits),
    ).toEqual({
      ok: true,
      body: "Thank you so much",
      name: null,
    });
  });
  it("rejects text that only looks blank", () => {
    expect(
      checkSubmission(form("\u115F\u1160\u3164\uFFA0\u2800".repeat(10)), limits)
        .ok,
    ).toBe(false);
  });
  it("rejects short text, spaces only, and a rude name", () => {
    expect(checkSubmission(form("123456789"), limits).ok).toBe(false);
    expect(checkSubmission(form(" ".repeat(50)), limits).ok).toBe(false);
    expect(checkSubmission(form("\u200b".repeat(50)), limits).ok).toBe(false);
    expect(checkSubmission(form("Thank you so much", "gago"), limits).ok).toBe(
      false,
    );
  });
});
