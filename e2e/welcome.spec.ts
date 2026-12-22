import { atEverySize, bar, expect, expectClearOfBar, test } from "./helpers";

test.use({ newVisitor: true });

atEverySize((size, tap) => {
  for (const reducedMotion of ["reduce", "no-preference"] as const) {
    test.describe(reducedMotion === "reduce" ? "still" : "full motion", () => {
      test.use({ reducedMotion });

      test("the welcome shows once, and Enter opens the page", async ({
        page,
      }) => {
        await page.goto("/");
        const welcome = page.getByText("Welcome to UIC 2026");
        await expect(welcome).toBeInViewport();
        // The footer has the same line, far below the screen.
        await expect(
          page.getByText("Praised be Jesus and Mary!").first(),
        ).toBeInViewport();

        await tap(page.getByRole("button", { name: "Enter" }));
        await expect(welcome).toBeHidden();
        await expectClearOfBar(page, /^UIC Christmas Tree/);

        await page.reload();
        // This tap only works when nothing covers the page.
        await tap(bar(page).getByRole("link", { name: "People Behind" }));
        await expectClearOfBar(page, "People Behind");
        await expect(welcome).toBeHidden();

        await page.goto("/messages");
        await tap(bar(page).getByRole("link", { name: "People Behind" }));
        await expectClearOfBar(page, "People Behind");
        await expect(welcome).toBeHidden();
      });
    });
  }
});
