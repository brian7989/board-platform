import { expect, test } from "@playwright/test";

const widgets = "http://localhost:5174";

test.beforeEach(async () => {
  await fetch("http://127.0.0.1:5175/reset", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ seed: 1, demand: false, speed: 1 }),
  });
});

test("a hostile widget is contained", async ({ page }) => {
  const crashes: Error[] = [];
  page.on("pageerror", (error) => crashes.push(error));

  await page.addInitScript(
    (layout) => {
      window.__OVERMIND_LAYOUT__ = layout;
    },
    [{ id: "h", title: "Hostile", src: `${widgets}/_hostile/index.html` }],
  );

  await page.goto("/");
  const body = page.frameLocator("iframe").locator("#root");
  await expect(body).toContainText("done");
  const report = (await body.textContent()) ?? "";
  expect(report).not.toContain("ALLOWED");
  expect(report).toContain("number as id: blocked BAD_REQUEST");
  expect(report).toContain("unknown id: blocked NOT_FOUND");
  expect(crashes).toEqual([]);
});
