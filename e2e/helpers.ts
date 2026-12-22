import {
  test as base,
  expect,
  type Locator,
  type Page,
} from "@playwright/test";

/** Every test also fails on a console error, a crash or a failed request. */
export const test = base.extend<{ newVisitor: boolean; noErrors: void }>({
  // Most tests start as someone who already went through the welcome.
  newVisitor: [false, { option: true }],
  noErrors: [
    async ({ page, newVisitor }, run) => {
      if (!newVisitor)
        await page.addInitScript(() => sessionStorage.setItem("welcomed", "1"));
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(`crash: ${error.message}`));
      page.on("console", (message) => {
        if (message.type() === "error")
          errors.push(`console: ${message.text()}`);
      });
      page.on("response", (response) => {
        if (response.status() >= 400)
          errors.push(`${response.status()}: ${response.url()}`);
      });
      page.on("requestfailed", (request) => {
        const reason = request.failure()?.errorText;
        // The browser drops half-loaded files when you leave a page. A dropped save still counts.
        if (reason === "net::ERR_ABORTED" && request.method() === "GET") return;
        errors.push(`${reason}: ${request.method()} ${request.url()}`);
      });
      await run();
      expect(errors, "errors in the browser").toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

type Tap = (target: Locator) => Promise<void>;

/** Writes the same tests for a phone and an upright iPad (with real touches) and a computer. */
export function atEverySize(
  tests: (size: "phone" | "iPad" | "computer", tap: Tap) => void,
) {
  for (const [size, viewport] of [
    ["phone", { width: 390, height: 844 }],
    ["iPad", { width: 820, height: 1180 }],
  ] as const) {
    test.describe(size, () => {
      test.use({ viewport, hasTouch: true, isMobile: true });
      tests(size, (target) => target.tap());
    });
  }
  test.describe("computer", () => {
    test.use({ viewport: { width: 1366, height: 768 } });
    tests("computer", (target) => target.click());
  });
}

export const bar = (page: Page) =>
  page.getByRole("navigation", { name: "Main" });

/** The heading is on the screen and the menu does not cover it: it is at the bottom on phones and upright iPads. */
export async function expectClearOfBar(page: Page, heading: string | RegExp) {
  const title = page.getByRole("heading", { name: heading }).first();
  await expect(title).toBeInViewport({ ratio: 1 });
  await expect(async () => {
    const menu = (await bar(page).boundingBox())!;
    const text = (await title.boundingBox())!;
    if (page.viewportSize()!.width < 1024)
      expect(text.y + text.height).toBeLessThanOrEqual(menu.y);
    else expect(text.y).toBeGreaterThanOrEqual(menu.y + menu.height);
  }).toPass({ timeout: 5_000 });
}

/** The number in a text like "12 goals in the capsule". */
export async function numberIn(text: Locator) {
  return Number((await text.textContent())!.match(/\d+/)![0]);
}
