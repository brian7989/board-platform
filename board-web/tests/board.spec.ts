import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("completing an item updates the tile", async ({ page }) => {
  const items = page.frameLocator('iframe[title="Items"]');
  await expect(items.getByRole("heading")).toHaveText("3 of 3 items left");
  await items.getByRole("button", { name: "Complete Invite team" }).click();
  await expect(items.getByRole("heading")).toHaveText("2 of 3 items left");
});

test("a reloaded widget gets the data again", async ({ page }) => {
  const items = page.frameLocator('iframe[title="Items"]');
  await items.getByRole("button", { name: "Complete Invite team" }).click();
  await expect(items.getByRole("heading")).toHaveText("2 of 3 items left");
  await items.locator("body").evaluate(() => location.reload());
  await expect(items.getByRole("heading")).toHaveText("2 of 3 items left");
  await items.getByRole("button", { name: "Complete Write docs" }).click();
  await expect(items.getByRole("heading")).toHaveText("1 of 3 items left");
});

test("a tile can be removed", async ({ page }) => {
  await page.getByRole("region", { name: "Items" }).getByRole("button", { name: "Remove" }).click();
  await expect(page.locator("iframe")).toHaveCount(0);
});
