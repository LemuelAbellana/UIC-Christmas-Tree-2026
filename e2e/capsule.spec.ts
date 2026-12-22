import type { Page } from "@playwright/test";
import {
  atEverySize,
  expect,
  expectClearOfBar,
  numberIn,
  test,
} from "./helpers";

const count = (page: Page) => page.getByText(/\d+\s*goals? in the capsule/);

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
      const playing = () =>
        page.evaluate(() =>
          [...document.querySelectorAll("audio")]
            .filter((player) => !player.paused && player.currentTime > 0)
            .map((player) => new URL(player.src).pathname),
        );
      await page.goto("/");
      const goalBox = page.getByLabel("Your goal for next year");
      await tap(goalBox);
      await expect.poll(playing).toEqual(["/music/we-wish-you.mp3"]);

      await goalBox.fill("Learn to play the bells");
      await tap(page.getByRole("button", { name: "Seal it" }));
      await expect.poll(playing).toEqual(["/music/seal.mp3"]);
      await expect(page.getByText("Your goal is sealed")).toBeVisible();
      // The jingle is about 9 seconds.
      await expect
        .poll(playing, { timeout: 20_000 })
        .toEqual(["/music/we-wish-you.mp3"]);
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
