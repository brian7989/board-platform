import { expect, type Page, test } from "@playwright/test";

const statsFrame = (page: Page) => page.frameLocator('iframe[title="Fleet stats"]');
const robotsFrame = (page: Page) => page.frameLocator('iframe[title="Robots"]');
const jobsFrame = (page: Page) => page.frameLocator('iframe[title="Jobs"]');

async function resetFleet(speed = 1) {
  await fetch("http://127.0.0.1:5175/reset", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ seed: 1, demand: false, speed }),
  });
}

test.beforeEach(async () => {
  await resetFleet(1);
});

test("every widget loads", async ({ page }) => {
  await page.goto("/");
  await expect(statsFrame(page).getByLabel("Robots active")).toBeVisible();
  await expect(
    robotsFrame(page).getByRole("list", { name: "Robots" }).getByRole("listitem"),
  ).toHaveCount(5);
  await expect(jobsFrame(page).getByRole("button", { name: "Create job" })).toBeVisible();
});

test("a created job reaches Done and updates fleet stats", async ({ page }) => {
  await resetFleet(8);
  await page.goto("/");
  const form = jobsFrame(page);
  await expect(form.getByRole("button", { name: "Create job" })).toBeVisible();
  await form.getByLabel("From", { exact: true }).selectOption({ index: 0 });
  await form.getByLabel("To", { exact: true }).selectOption({ index: 1 });
  await form.getByRole("button", { name: "Create job" }).click();
  const jobs = form.getByRole("list", { name: "Jobs" }).getByRole("listitem");
  await expect(jobs).toHaveCount(1);
  await expect(jobs.first().getByText("Done")).toBeVisible({ timeout: 30_000 });
  await expect(statsFrame(page).getByLabel("Jobs done")).toContainText("1");
});

test("the same From and To is refused", async ({ page }) => {
  await page.goto("/");
  const form = jobsFrame(page);
  await expect(form.getByRole("button", { name: "Create job" })).toBeVisible();
  await form.getByLabel("From", { exact: true }).selectOption({ index: 0 });
  await form.getByLabel("To", { exact: true }).selectOption({ index: 0 });
  await form.getByRole("button", { name: "Create job" }).click();
  await expect(form.getByRole("alert")).toBeVisible();
});

test("a section can be removed", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "Robots" });
  await expect(section).toBeVisible();
  await section.getByRole("button", { name: "Remove" }).click();
  await expect(section).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Jobs", exact: true })).toBeVisible();
});

test("Overmind fits the window without scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(statsFrame(page).getByLabel("Robots active")).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
