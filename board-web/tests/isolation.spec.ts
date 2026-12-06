import { expect, test } from "@playwright/test";

const widgets = "http://localhost:5174";
const url = "/?seed=1&demand=off";

test("a hostile widget is contained", async ({ page }) => {
  const crashes: Error[] = [];
  page.on("pageerror", (e) => crashes.push(e));
  await page.route("**/layout.json", (route) =>
    route.fulfill({
      json: [{ id: "h", title: "Hostile", src: `${widgets}/_hostile/index.html`, height: 300 }],
    }),
  );
  await page.goto(url);
  const body = page.frameLocator("iframe").locator("#root");
  await expect(body).toContainText("done");
  const report = await body.innerText();
  console.log(report);
  expect(report).not.toContain("ALLOWED");
  expect(report).toContain("number as id: blocked INVALID");
  expect(report).toContain("unknown id: blocked NOT_FOUND");
  expect(crashes).toEqual([]);
});

test("a widget that never connects shows as unavailable", async ({ page }) => {
  await page.route("**/layout.json", (route) =>
    route.fulfill({
      json: [
        { id: "x", title: "Broken", src: "about:blank", height: 200 },
        { id: "fleet", title: "Fleet", src: `${widgets}/fleet-panel/index.html`, height: 480 },
      ],
    }),
  );
  await page.goto(url);
  await expect(page.getByRole("region", { name: "Broken" }).getByRole("alert")).toHaveText("Widget unavailable.", {
    timeout: 8000,
  });
  await expect(
    page.frameLocator('iframe[title="Fleet"]').getByRole("list", { name: "Robots" }).getByRole("listitem"),
  ).toHaveCount(5);
});
