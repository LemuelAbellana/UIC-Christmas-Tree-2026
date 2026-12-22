import type { Page } from "@playwright/test";
import {
  atEverySize,
  expect,
  expectClearOfBar,
  numberIn,
  test,
} from "./helpers";

const count = (page: Page) => page.getByText(/\d+\s*goals? in the capsule/);

/** The sounds you can hear right now. */
const playing = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("audio")]
      .filter((player) => !player.paused && player.currentTime > 0)
      .map((player) => new URL(player.src).pathname),
  );

atEverySize((size, tap) => {
  /** Seals a goal from this address and checks that the count went up by one. */
  async function seal(page: Page, address: string, goal: string) {
    await page.goto(address);
    const before = await numberIn(count(page));
    await page.getByLabel("Your goal for next year").fill(goal);
    await tap(page.getByRole("button", { name: "Seal it" }));
    await expect(page.getByText("Your goal is sealed")).toBeVisible({
      timeout: 20_000,
    });
    await expect.poll(() => numberIn(count(page))).toBe(before + 1);
  }
  const readAll = (page: Page) =>
    page.getByRole("link", { name: "Read all goals" });

  test("seal a goal and read it in All Goals", async ({ page }) => {
    const goal = `Learn to swim, from the ${size}`;
    await seal(page, "/", goal);
    await tap(readAll(page));
    await expectClearOfBar(page, /^All Goals/);
    const note = page.getByRole("listitem").filter({ hasText: goal });
    await expect(note).toContainText("Anonymous");
    await tap(note.getByRole("button", { name: /^Open the goal/ }));
    const popup = page.getByRole("dialog", { name: "Goal" });
    await expect(popup).toContainText(goal);
    await tap(popup.getByRole("button", { name: "Close" }));
    await expect(popup).toBeHidden();
  });

  test('after sealing on "/#time-capsule", the next page opens at the top', async ({
    page,
  }) => {
    await seal(page, "/#time-capsule", `Read more books, from the ${size}`);
    await tap(readAll(page));
    await expect(page).toHaveURL("/goals");
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    await expectClearOfBar(page, /^All Goals/);
  });

  if (size === "computer")
    test("sealing plays a jingle, then the song goes on", async ({ page }) => {
      await page.goto("/");
      const goalBox = page.getByLabel("Your goal for next year");
      await tap(goalBox);
      await expect
        .poll(() => playing(page))
        .toEqual(["/music/we-wish-you.mp3"]);

      await goalBox.fill("Learn to play the bells");
      await tap(page.getByRole("button", { name: "Seal it" }));
      await expect.poll(() => playing(page)).toEqual(["/music/seal.mp3"]);
      await expect(page.getByText("Your goal is sealed")).toBeVisible();
      await expect
        .poll(() => playing(page))
        .toEqual(["/music/we-wish-you.mp3"]);
    });

  if (size === "computer")
    test("sealing plays its jingle with the music off, and the music stays off", async ({
      page,
    }) => {
      await page.goto("/");
      const button = page.getByRole("button", { name: "Christmas music" });
      await tap(button);
      await expect(button).toHaveAttribute("aria-pressed", "true");
      await tap(button);
      await page.getByLabel("Your goal for next year").fill("Enjoy the quiet");
      await tap(page.getByRole("button", { name: "Seal it" }));
      await expect.poll(() => playing(page)).toEqual(["/music/seal.mp3"]);
      await expect(button).toHaveAttribute("aria-pressed", "false");
      await expect(page.getByText("Your goal is sealed")).toBeVisible();
      await expect.poll(() => playing(page)).toEqual([]);
      await page.waitForTimeout(500); // the song would come back just after the jingle
      expect(await playing(page)).toEqual([]);
      await expect(button).toHaveAttribute("aria-pressed", "false");
    });

  if (size === "computer")
    test("someone else's new goal shows up without disturbing what you do", async ({
      page,
      browser,
    }) => {
      test.slow(); // waits for two checks
      const goal = "Surprise everyone who is watching";
      const draft = "Half of a goal, not done y";
      const goalBox = page.getByLabel("Your goal for next year");
      const scrolled = () => page.evaluate(() => scrollY);
      await page.goto("/#time-capsule");
      await page.evaluate(() => Object.assign(window, { sameLoad: true }));
      const before = await numberIn(count(page));
      await goalBox.fill(draft);
      await page.evaluate(() =>
        document.getElementById("our-2026")!.scrollIntoView(),
      );
      await expect(goalBox).not.toBeInViewport();
      const goals = await page.context().newPage();
      await goals.addInitScript(() => sessionStorage.setItem("welcomed", "1"));
      await goals.goto("/goals");
      await goals.evaluate(() => Object.assign(window, { sameLoad: true }));
      const place = await scrolled();

      const other = await browser.newContext();
      const theirs = await other.newPage();
      await theirs.addInitScript(() => sessionStorage.setItem("welcomed", "1"));
      await seal(theirs, "/", goal);

      // The pages look for news every 15 seconds.
      await Promise.all([
        expect(goals.getByText(goal)).toBeVisible({ timeout: 25_000 }),
        page.waitForTimeout(16_000), // time for a check: nothing may change while there is a draft
      ]);
      expect(await numberIn(count(page))).toBe(before);
      await expect(goalBox).toHaveValue(draft);
      expect(Math.abs((await scrolled()) - place)).toBeLessThan(5);

      await goalBox.fill("");
      await page.evaluate(() =>
        document.getElementById("our-2026")!.scrollIntoView(),
      );
      const again = await scrolled();
      await expect
        .poll(() => numberIn(count(page)), { timeout: 25_000 })
        .toBe(before + 1);
      await page.waitForTimeout(500); // a jump can come just after the new count
      expect(Math.abs((await scrolled()) - again)).toBeLessThan(5);
      for (const open of [page, goals])
        expect(await open.evaluate(() => "sameLoad" in window)).toBe(true);
      await other.close();
    });

  test.describe("full motion", () => {
    test.use({ reducedMotion: "no-preference" });

    test("the paper plane goes away and the goal is sealed", async ({
      page,
    }) => {
      const goal = `Fly a real plane, from the ${size}`;
      await seal(page, "/", goal);
      // This tap waits until nothing covers the page.
      await tap(readAll(page));
      await expect(page.getByText(goal)).toBeVisible();
    });
  });
});
