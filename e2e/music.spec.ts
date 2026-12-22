import { atEverySize, expect, test } from "./helpers";

atEverySize((_size, tap) => {
  test("music starts with the first tap, and stays off once turned off", async ({
    page,
  }) => {
    await page.goto("/people");
    const button = page.getByRole("button", { name: "Christmas music" });
    const isPlaying = () =>
      page.evaluate(() => {
        const player = document.querySelector("audio")!;
        return !player.paused && player.currentTime > 0;
      });
    await expect(button).toHaveAttribute("aria-pressed", "false");

    await tap(page.getByRole("heading", { name: "People Behind" }));
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect.poll(isPlaying).toBe(true);

    await tap(button);
    await expect(button).toHaveAttribute("aria-pressed", "false");
    expect(await isPlaying()).toBe(false);

    await page.reload();
    await tap(page.getByRole("heading", { name: "People Behind" }));
    await expect(button).toHaveAttribute("aria-pressed", "false");

    await tap(button);
    await expect.poll(isPlaying).toBe(true);
  });
});
