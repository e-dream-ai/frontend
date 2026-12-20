import { expect, test } from "./fixtures";
import { DREAM_PROMPT, dream, playlist } from "./sample-data";

// Each test looks for something only a working page shows. A render crash
// brings up the "not found" page, and a blank page has no error at all.

test.describe("signed in", () => {
  test("home shows the remote control", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveURL("/rc");
    await expect(
      page.getByRole("button", { name: "Start Web Player" }),
    ).toBeVisible();
  });

  test("feed lists a dream and a playlist", async ({ page }) => {
    await page.goto("/feed");

    await expect(page.getByText(dream.name)).toBeVisible();
    await expect(page.getByText(playlist.name)).toBeVisible();
  });

  test("playlists lists a playlist", async ({ page }) => {
    await page.goto("/playlists");

    await expect(page.getByText(playlist.name)).toBeVisible();
  });

  test("playlist shows its name and its dream", async ({ page }) => {
    await page.goto(`/playlist/${playlist.uuid}`);

    await expect(page.getByText(playlist.name, { exact: true })).toBeVisible();
    await expect(page.getByText(dream.name)).toBeVisible();
  });

  test("dream shows its name and its prompt", async ({ page }) => {
    await page.goto(`/dream/${dream.uuid}`);

    await expect(page.getByText(dream.name, { exact: true })).toBeVisible();
    await expect(
      page.getByRole("textbox").filter({ hasText: DREAM_PROMPT }),
    ).toBeVisible();
  });

  test("create shows the upload form", async ({ page }) => {
    await page.goto("/create/dream");

    await expect(
      page
        .getByRole("tabpanel", { name: "Create dream" })
        .getByText("Upload or drop here."),
    ).toBeVisible();
  });
});

test.describe("signed out", () => {
  test.use({ signedIn: false });

  test("home shows the about page", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveURL("/about");
    await expect(
      page.getByRole("button", { name: "Create Account" }),
    ).toBeVisible();
  });

  test("sign in shows the form", async ({ page }) => {
    await page.goto("/signin");

    await expect(page.getByRole("textbox", { name: "Email" })).toBeVisible();
  });
});
