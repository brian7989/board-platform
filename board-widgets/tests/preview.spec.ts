import { expect, test } from "@playwright/test";
import type { Actions } from "@your-org/board-sdk/contract";

// Type check only (never runs): the id must be a string.
export function typeCheck(a: Actions) {
  // @ts-expect-error number is not allowed
  void a.items.complete(42);
}

test("preview shows sample data and each state", async ({ page }) => {
  await page.goto("/_preview/index.html");
  const widget = page.frameLocator("iframe");
  await expect(widget.getByRole("heading")).toHaveText("3 of 3 items left");
  await widget.getByRole("button", { name: "Complete Invite team" }).click();
  await expect(widget.getByRole("heading")).toHaveText("2 of 3 items left");
  await page.getByLabel("State").selectOption("loading");
  await expect(widget.getByText("Loading items…")).toBeVisible();
  await page.getByLabel("State").selectOption("empty");
  await expect(widget.getByText("No incomplete items.")).toBeVisible();
});
