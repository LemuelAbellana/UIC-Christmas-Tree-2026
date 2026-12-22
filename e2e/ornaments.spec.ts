import type { Page } from "@playwright/test";
import { atEverySize, expect, test } from "./helpers";

const openForm = (page: Page) =>
  page.getByRole("button", { name: "Hang an Ornament" });
const form = (page: Page) =>
  page.getByRole("dialog", { name: "Hang an ornament" });
// On all the trees. Only the ones on the center tree can be tapped.
const ornaments = (page: Page) => page.locator('[id^="ornament-"]');

/** The sounds you can hear right now. */
const playing = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("audio")]
      .filter((player) => !player.paused && player.currentTime > 0)
      .map((player) => new URL(player.src).pathname),
  );

atEverySize((size, tap) => {
  // Each size uses its own two choices, so there is only one ornament of each kind to find.
  const NOTES =
    size === "phone"
      ? [
          {
            to: "Mentor",
            body: "Thank you for the phone lessons",
            name: "Ana",
          },
          { to: "Friend", body: "Thank you for the phone calls", name: "" },
        ]
      : [
          { to: "Myself", body: "You did well at the computer", name: "Ben" },
          { to: "UIC", body: "Thank you for the computer lab", name: "" },
        ];

  test("hang two, read them on the tree and in All Messages", async ({
    page,
  }) => {
    // The four kinds are taken by the other sizes. The 3D test below hangs one on the iPad.
    test.skip(size === "iPad");
    await page.goto("/");
    const before = await ornaments(page).count();

    for (const [i, note] of NOTES.entries()) {
      await tap(openForm(page));
      await tap(
        form(page)
          .getByRole("group", { name: "Who is it for?" })
          .getByText(note.to),
      );
      await form(page).getByLabel("Your message").fill(note.body);
      await form(page).getByLabel("Your name").fill(note.name);
      await tap(form(page).getByRole("button", { name: "Hang it" }));

      await expect(form(page)).toBeHidden();
      await expect(
        page.getByText("Your ornament is on the tree"),
      ).toBeInViewport();
      await expect(ornaments(page)).toHaveCount(before + i + 1);

      await tap(page.getByRole("button", { name: `Message to ${note.to}` }));
      const bubble = page.getByRole("group", { name: `Message to ${note.to}` });
      await expect(bubble).toBeInViewport({ ratio: 1 });
      await expect(bubble).toContainText(note.body);
      await expect(bubble).toContainText(note.name || "Anonymous");
      await page.keyboard.press("Escape");
      await expect(bubble).toBeHidden();
    }

    const thanks = page.getByText("Both your ornaments are up. Thank you!");
    await expect(thanks).toBeVisible();
    await expect(openForm(page)).toBeHidden();
    await page.reload();
    await expect(thanks).toBeVisible();

    await tap(page.getByRole("link", { name: "Read all messages" }));
    const tabs = page.getByRole("navigation", {
      name: "Who the messages are for",
    });
    for (const note of NOTES) {
      const tab = tabs.getByRole("link", { name: note.to });
      await tap(tab);
      await expect(tab).toHaveAttribute("aria-current", "page");
      const tiles = page.getByRole("main").getByRole("listitem");
      const tile = tiles.filter({ hasText: note.body });
      await expect(tile).toContainText(note.name || "Anonymous");
      const other = NOTES.find((one) => one !== note)!;
      await expect(tiles.filter({ hasText: other.body })).toHaveCount(0);
    }
  });

  test("the trees turn with the buttons and with a tap on a side tree", async ({
    page,
  }) => {
    await page.goto("/");
    const center = page.locator('[data-place="center"]');
    await expect(center).toHaveAccessibleName("Tree 2");
    await tap(page.getByRole("button", { name: "Next tree" }));
    await expect(center).toHaveAccessibleName("Tree 3");
    await expect(page).toHaveURL(/tree=3/);
    // Around the circle: tree 1 comes after the last one.
    await tap(page.getByRole("button", { name: "Next tree" }));
    await expect(center).toHaveAccessibleName("Tree 1");
    await tap(page.getByRole("button", { name: "Previous tree" }));
    await expect(center).toHaveAccessibleName("Tree 3");
    // On a phone most of a side tree is hidden, so tap the edge of the screen.
    await page.evaluate(() => scrollTo(0, 0));
    const box = (await page
      .getByRole("button", { name: "Show tree 1" })
      .boundingBox())!;
    const x = Math.min(box.x + box.width / 2, page.viewportSize()!.width - 12);
    const y = box.y + box.height * 0.5;
    if (size === "computer") await page.mouse.click(x, y);
    else await page.touchscreen.tap(x, y);
    await expect(center).toHaveAccessibleName("Tree 1");
  });

  test("a blocked word is refused and the text stays", async ({ page }) => {
    await page.goto("/");
    const before = await ornaments(page).count();
    await tap(openForm(page));
    const message = form(page).getByLabel("Your message");
    await message.fill("This is a shitty message");
    await tap(form(page).getByRole("button", { name: "Hang it" }));
    await expect(form(page).getByRole("alert")).toContainText("keep it kind");
    await expect(message).toHaveValue("This is a shitty message");
    await page.reload();
    await expect(ornaments(page)).toHaveCount(before);
  });

  test.describe("full motion", () => {
    test.use({ reducedMotion: "no-preference" });

    test("the 3D ornament goes away and the new one is up", async ({
      page,
    }) => {
      const body = `Hello from the 3D ornament on the ${size}`;
      await page.goto("/");
      const before = await ornaments(page).count();
      await tap(openForm(page));
      await form(page).getByLabel("Your message").fill(body);
      await tap(form(page).getByRole("button", { name: "Hang it" }));
      await expect(page.getByText("Your ornament is on the tree")).toBeVisible({
        timeout: 20_000,
      });
      await expect(ornaments(page)).toHaveCount(before + 1);
      // This tap waits until nothing covers the page.
      await tap(page.getByRole("link", { name: "Read all messages" }));
      await expect(page.getByText(body)).toBeVisible();
    });
  });

  test("hanging plays a jingle, then the song goes on", async ({ page }) => {
    test.skip(size !== "computer");
    await page.goto("/");
    await tap(openForm(page)); // the first tap starts the song
    await expect.poll(() => playing(page)).toEqual(["/music/we-wish-you.mp3"]);
    await form(page).getByLabel("Your message").fill("Hello with a jingle");
    await tap(form(page).getByRole("button", { name: "Hang it" }));
    await expect.poll(() => playing(page)).toEqual(["/music/hang.mp3"]);
    await expect(form(page)).toBeHidden();
    await expect.poll(() => playing(page)).toEqual(["/music/we-wish-you.mp3"]);
  });

  test("hanging plays its jingle with the music off, and the music stays off", async ({
    page,
  }) => {
    test.skip(size !== "computer");
    await page.goto("/");
    const button = page.getByRole("button", { name: "Christmas music" });
    await tap(button);
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await tap(button);
    await tap(openForm(page));
    await form(page).getByLabel("Your message").fill("Hello without the song");
    await tap(form(page).getByRole("button", { name: "Hang it" }));
    await expect.poll(() => playing(page)).toEqual(["/music/hang.mp3"]);
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await expect(form(page)).toBeHidden();
    await expect.poll(() => playing(page)).toEqual([]);
    await page.waitForTimeout(500); // the song would come back just after the jingle
    expect(await playing(page)).toEqual([]);
    await expect(button).toHaveAttribute("aria-pressed", "false");
  });
});

// Last in this file: "hang two" needs each kind of ornament to be there only once.
test("someone else's new ornament shows up on open pages by itself", async ({
  page,
  browser,
}) => {
  const body = "Hello to everyone who is watching";
  await page.goto("/");
  await page.evaluate(() => Object.assign(window, { sameLoad: true }));
  const before = await ornaments(page).count();
  const messages = await page.context().newPage();
  await messages.addInitScript(() => sessionStorage.setItem("welcomed", "1"));
  await messages.goto("/messages");
  await messages.evaluate(() => Object.assign(window, { sameLoad: true }));

  const other = await browser.newContext();
  const theirs = await other.newPage();
  await theirs.addInitScript(() => sessionStorage.setItem("welcomed", "1"));
  await theirs.goto("/");
  await openForm(theirs).click();
  await form(theirs).getByLabel("Your message").fill(body);
  await form(theirs).getByRole("button", { name: "Hang it" }).click();
  await expect(form(theirs)).toBeHidden();

  // The pages look for news every 15 seconds.
  await expect(ornaments(page)).toHaveCount(before + 1, { timeout: 25_000 });
  await expect(messages.getByText(body)).toBeVisible({ timeout: 25_000 });
  for (const open of [page, messages])
    expect(await open.evaluate(() => "sameLoad" in window)).toBe(true);
  await other.close();
});
