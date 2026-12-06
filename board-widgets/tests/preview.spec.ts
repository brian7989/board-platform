import { expect, test } from "@playwright/test";
import { actions } from "@your-org/board-sdk/widget";

// Type check only (never runs): the id must be a string.
export function typeCheck() {
  // @ts-expect-error number is not allowed
  void actions.jobs.cancel(42);
}

test("robots-table preview lists the robots and shows the loading state", async ({ page }) => {
  await page.goto("/_preview/index.html");
  const widget = page.frameLocator("iframe");
  await expect(widget.getByRole("list", { name: "Robots" }).getByRole("listitem")).toHaveCount(5);
  await page.getByLabel("State").selectOption("loading");
  await expect(widget.getByText("Loading robots…")).toBeVisible();
});

test("robots-table preview pauses a robot", async ({ page }) => {
  await page.goto("/_preview/index.html");
  const row = page.frameLocator("iframe").getByRole("listitem", { name: "Robot AMR 2" });
  await row.getByRole("button", { name: "Pause" }).click();
  await expect(row).toContainText("Paused");
});

test("jobs-table preview shows the new job form", async ({ page }) => {
  await page.goto("/_preview/index.html?widget=jobs-table");
  await expect(page.frameLocator("iframe").getByRole("button", { name: "Create job" })).toBeVisible();
});

test("floor-3d preview shows the robot picker", async ({ page }) => {
  await page.goto("/_preview/index.html?widget=floor-3d");
  await expect(page.frameLocator("iframe").getByLabel("Robot")).toBeVisible();
});

test("fleet-stats preview shows the active robots", async ({ page }) => {
  await page.goto("/_preview/index.html?widget=fleet-stats");
  await expect(page.frameLocator("iframe").getByLabel("Robots active")).toBeVisible();
});

test("battery-monitor preview lists the batteries", async ({ page }) => {
  await page.goto("/_preview/index.html?widget=battery-monitor");
  await expect(page.frameLocator("iframe").getByRole("list", { name: "Batteries" }).getByRole("listitem")).toHaveCount(5);
});

test("activity-feed preview shows the connected line", async ({ page }) => {
  await page.goto("/_preview/index.html?widget=activity-feed");
  await expect(page.frameLocator("iframe").getByRole("list", { name: "Activity" })).toContainText("Connected");
});
