import { expect, test } from "@playwright/test";
import { actions } from "@your-org/board-sdk/widget";

// Type check only (never runs): the id must be a string.
export function typeCheck() {
  // @ts-expect-error number is not allowed
  void actions.jobs.cancel(42);
}

test("fleet-panel preview lists the robots and shows the loading state", async ({ page }) => {
  await page.goto("/_preview/index.html");
  const widget = page.frameLocator("iframe");
  await expect(widget.getByRole("list", { name: "Robots" }).getByRole("listitem")).toHaveCount(5);
  await page.getByLabel("State").selectOption("loading");
  await expect(widget.getByText("Loading fleet…")).toBeVisible();
});

test("floor-3d preview shows the robot picker", async ({ page }) => {
  await page.goto("/_preview/index.html?widget=floor-3d");
  await expect(page.frameLocator("iframe").getByLabel("Robot")).toBeVisible();
});
