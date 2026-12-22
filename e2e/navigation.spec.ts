import { atEverySize, bar, expect, expectClearOfBar, test } from "./helpers";

const PAGES = [
  { path: "/", heading: /^UIC Christmas Tree/ },
  { path: "/messages", heading: "All Messages" },
  { path: "/goals", heading: /^All Goals/ },
  { path: "/people", heading: "People Behind" },
];
const LINKS = [
  { name: "Tree", heading: /^UIC Christmas Tree/ },
  { name: "Our 2026", heading: "Our 2026" },
  { name: "Time Capsule", heading: "Time Capsule" },
  { name: "People Behind", heading: "People Behind" },
];

atEverySize((size, tap) => {
  for (const { path, heading } of PAGES) {
    test(`from ${path}: menu, logo, Back, no sideways scroll`, async ({
      page,
    }) => {
      await page.goto(path);
      await expectClearOfBar(page, heading);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(page.viewportSize()!.width);

      for (const link of LINKS) {
        await tap(
          bar(page).getByRole("link", { name: link.name, exact: true }),
        );
        await expectClearOfBar(page, link.heading);
        // A link to the page you are already on adds nothing to go back from.
        if (path === "/people" && link.name === "People Behind") continue;
        await page.goBack();
        await expect(page).toHaveURL(path);
        await expectClearOfBar(page, heading);
      }

      await tap(
        page
          .getByRole("banner")
          .getByRole("link", { name: /Google Developer/ }),
      );
      await expect(page).toHaveURL("/");
      await expectClearOfBar(page, PAGES[0].heading);
    });
  }
});

test("the keyboard goes on from the section a menu link leads to", async ({
  page,
}) => {
  for (const path of ["/", "/people"]) {
    await page.goto(path);
    await bar(page).getByRole("link", { name: "Time Capsule" }).press("Enter");
    await expectClearOfBar(page, "Time Capsule");
    await page.keyboard.press("Tab");
    await expect(page.getByLabel("Your goal for next year")).toBeFocused();
  }
});

test("every link inside the site works", async ({ page }) => {
  const links = new Set<string>();
  for (const { path } of PAGES) {
    await page.goto(path);
    for (const link of await page.getByRole("link").all()) {
      const href = await link.getAttribute("href");
      if (href?.startsWith("/")) links.add(href);
    }
  }
  expect(links.size).toBeGreaterThan(5);
  for (const href of links) {
    expect((await page.goto(href))?.ok() ?? true, href).toBe(true);
    const section = href.split("#")[1];
    if (section) await expect(page.locator(`[id="${section}"]`)).toBeVisible();
  }
});
