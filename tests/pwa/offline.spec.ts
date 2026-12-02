import { expect, test } from "@playwright/test";

test("manifest is served with installable icons", async ({ request }) => {
  const m = await (await request.get("/manifest.webmanifest")).json();
  expect(m.display).toBe("standalone");
  expect(m.icons.map((i: { sizes: string }) => i.sizes)).toEqual(expect.arrayContaining(["192x192", "512x512"]));
  for (const i of m.icons) expect((await request.get(i.src)).ok()).toBe(true);
});

test("visited pages open offline", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // from here on assets pass through the worker and get cached
  await expect(page.getByRole("heading", { name: "TİD Öğren" })).toBeVisible();
  await page.goto("/lesson/alfabe-1");
  await expect(page.getByTestId("option").first()).toBeVisible();

  await context.setOffline(true);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "TİD Öğren" })).toBeVisible();
  await page.goto("/lesson/alfabe-1");
  await expect(page.getByTestId("option").first()).toBeVisible();
});
