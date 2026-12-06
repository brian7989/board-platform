import { expect, test } from "@playwright/test";

const widgets = "http://localhost:5174";

test("a hostile widget is contained", async ({ page }) => {
  const crashes: Error[] = [];
  page.on("pageerror", (e) => crashes.push(e));
  await page.route("**/tiles.json", (route) =>
    route.fulfill({ json: [{ id: "h", title: "Hostile", src: `${widgets}/hostile/index.html` }] }),
  );
  await page.goto("/");
  const body = page.frameLocator("iframe").locator("#root");
  await expect(body).toContainText("done");
  const report = await body.innerText();
  console.log(report);
  expect(report).not.toContain("ALLOWED");
  expect(report).toContain("number as id: blocked FAILED\n"); // our own errors carry no stack
  expect(report).toMatch(/unknown id: blocked NOT_FOUND\n/);
  expect(report).toContain("unknown id: blocked");
  expect(crashes).toEqual([]);
});

test("a widget that never connects shows as unavailable", async ({ page }) => {
  await page.route("**/tiles.json", (route) =>
    route.fulfill({
      json: [
        { id: "x", title: "Broken", src: "about:blank" },
        { id: "ok", title: "Items", src: `${widgets}/todo/index.html` },
      ],
    }),
  );
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Broken" }).getByRole("alert")).toHaveText("Widget unavailable.", {
    timeout: 8000,
  });
  await expect(page.frameLocator('iframe[title="Items"]').getByRole("heading")).toHaveText("3 of 3 items left");
});
