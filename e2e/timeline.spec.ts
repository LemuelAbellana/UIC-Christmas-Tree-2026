import type { Page } from "@playwright/test";
import { atEverySize, expect, test } from "./helpers";

const light = (page: Page, month: string) =>
  page.getByRole("tab", { name: month });
const panel = (page: Page, month: string) =>
  page.getByRole("tabpanel", { name: month });

/** On phones the string slides to this month's light when the page starts. Wait for that. */
async function lightsReady(page: Page) {
  await expect(page.getByRole("tab", { selected: true })).toBeInViewport({
    ratio: 1,
  });
}

async function expectOpen(page: Page, month: string) {
  await expect(light(page, month)).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel")).toHaveCount(1); // hidden months don't count
  await expect(panel(page, month).getByRole("listitem").first()).toBeVisible();
}

atEverySize((size, tap) => {
  test("open months by tapping and by keyboard", async ({ page }) => {
    await page.goto("/#our-2026");
    await lightsReady(page);
    await tap(light(page, "March"));
    await expectOpen(page, "March");
    await tap(page.getByRole("button", { name: "Next month: April" }));
    await expectOpen(page, "April");
    await tap(page.getByRole("button", { name: "Previous month: March" }));
    await expectOpen(page, "March");

    await light(page, "March").focus();
    await page.keyboard.press("ArrowRight");
    await expectOpen(page, "April");
    await expect(light(page, "April")).toBeFocused();
    await page.keyboard.press("End");
    await expectOpen(page, "December");
    await page.keyboard.press("Home");
    await expectOpen(page, "January");
    await expect(light(page, "January")).toBeInViewport({ ratio: 1 });
  });

  test('"I was there" is remembered and can be removed', async ({ page }) => {
    const card = panel(page, "March").getByRole("listitem");

    async function answer(from: string, to: string) {
      await page.goto("/#our-2026");
      await lightsReady(page);
      await tap(light(page, "March"));
      const saved = page.waitForResponse(
        (response) =>
          response.request().method() === "POST" &&
          "next-action" in response.request().headers(),
      );
      await tap(card.getByRole("button", { name: from }));
      await (await saved).finished();
      await expect(card.getByRole("button", { name: to })).toBeVisible();

      await page.reload();
      await lightsReady(page);
      await tap(light(page, "March"));
      await expect(card.getByRole("button", { name: to })).toBeVisible();
    }

    await answer("I was there", "You were there");
    await expect(card.getByText("1 was there")).toBeVisible();
    await answer("You were there", "I was there");
    await expect(card.getByText("1 was there")).toBeHidden();
  });

  test("a photo opens bigger and closes", async ({ page }) => {
    await page.goto("/#our-2026");
    await lightsReady(page);
    await tap(light(page, "March"));
    const photo = page.getByRole("button", { name: /^See bigger photo/ });
    const dialog = page.getByRole("dialog");

    await tap(photo);
    const picture = dialog.getByRole("img");
    await expect(picture).toBeInViewport({ ratio: 1 });
    await expect
      .poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    await tap(dialog.getByRole("button", { name: "Close" }));
    await expect(dialog).toBeHidden();

    await tap(photo);
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });
});
