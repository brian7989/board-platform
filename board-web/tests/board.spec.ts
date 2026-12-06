import { expect, test, type Page } from "@playwright/test";

const url = "/?seed=1&demand=off";
const jobsFrame = (page: Page) => page.frameLocator('iframe[title="Jobs"]');
const robotsFrame = (page: Page) => page.frameLocator('iframe[title="Robots"]');
const widget = (page: Page, title: string) => page.frameLocator(`iframe[title="${title}"]`);
const floor = (page: Page) => page.frameLocator('iframe[title="Floor"]');

test("the floor and the robots table load", async ({ page }) => {
  await page.goto(url);
  await expect(robotsFrame(page).getByRole("list", { name: "Robots" }).getByRole("listitem")).toHaveCount(5);
  await expect(floor(page).getByLabel("Robot")).toBeVisible();
});

test("a created job reaches Done", async ({ page }) => {
  await page.goto(`${url}&speed=8`);
  const form = jobsFrame(page);
  await expect(form.getByRole("button", { name: "Create job" })).toBeVisible();
  await form.getByLabel("From", { exact: true }).selectOption({ index: 0 });
  await form.getByLabel("To", { exact: true }).selectOption({ index: 1 });
  await form.getByRole("button", { name: "Create job" }).click();
  const jobs = form.getByRole("list", { name: "Jobs" }).getByRole("listitem");
  await expect(jobs).toHaveCount(1);
  await expect(jobs.first().getByText("Done")).toBeVisible({ timeout: 30_000 });
});

test("the same From and To is refused", async ({ page }) => {
  await page.goto(url);
  const form = jobsFrame(page);
  await expect(form.getByRole("button", { name: "Create job" })).toBeVisible();
  await form.getByLabel("From", { exact: true }).selectOption({ index: 0 });
  await form.getByLabel("To", { exact: true }).selectOption({ index: 0 });
  await form.getByRole("button", { name: "Create job" }).click();
  await expect(form.getByRole("alert")).toBeVisible();
});

test("pausing the robot selected in the floor card shows it paused in the robots table", async ({ page }) => {
  await page.goto(url);
  const select = floor(page).getByLabel("Robot");
  await expect(select).toBeVisible();
  const name = (await select.locator("option:checked").innerText()).trim();
  await floor(page).getByRole("button", { name: "Pause" }).click();
  await expect(robotsFrame(page).getByRole("listitem", { name: `Robot ${name}` }).getByText("Paused")).toBeVisible();
});

test("a reloaded widget gets data again", async ({ page }) => {
  await page.goto(url);
  const robots = robotsFrame(page).getByRole("list", { name: "Robots" });
  const first = robots.getByRole("listitem").first();
  await first.getByRole("button", { name: "Pause" }).click();
  await expect(first.getByText("Paused")).toBeVisible();
  await robotsFrame(page).locator("body").evaluate(() => location.reload());
  await expect(robots.getByRole("listitem")).toHaveCount(5);
  await expect(first.getByText("Paused")).toBeVisible();
});

test("a section can be removed", async ({ page }) => {
  await page.goto(url);
  const section = page.getByRole("region", { name: "Floor" });
  await expect(section).toBeVisible();
  await section.getByRole("button", { name: "Remove" }).click();
  await expect(section).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Jobs", exact: true })).toBeVisible();
});

test("every widget loads", async ({ page }) => {
  await page.goto(url);
  await expect(widget(page, "Fleet stats").getByLabel("Robots active")).toBeVisible();
  await expect(floor(page).getByLabel("Robot")).toBeVisible();
  await expect(robotsFrame(page).getByRole("list", { name: "Robots" }).getByRole("listitem")).toHaveCount(5);
  await expect(jobsFrame(page).getByRole("button", { name: "Create job" })).toBeVisible();
  await expect(widget(page, "Batteries").getByRole("list", { name: "Batteries" }).getByRole("listitem")).toHaveCount(5);
  await expect(widget(page, "Activity").getByRole("list", { name: "Activity" })).toContainText("Connected");
});

test("activity shows a paused robot", async ({ page }) => {
  await page.goto(url);
  const activity = widget(page, "Activity").getByRole("list", { name: "Activity" });
  await expect(activity).toContainText("Connected");
  await robotsFrame(page).getByRole("list", { name: "Robots" }).getByRole("listitem").first().getByRole("button", { name: "Pause" }).click();
  await expect(activity).toContainText("paused");
});

test("the board fits the window without scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(url);
  await expect(widget(page, "Fleet stats").getByLabel("Robots active")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  expect(overflow).toBeLessThanOrEqual(0);
});
