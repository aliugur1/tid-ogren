import { expect, test, type Page } from "@playwright/test";

// The app only exposes right answers (data-correct / data-sign-id) when NEXT_PUBLIC_E2E=1, which playwright.config.ts sets.

const finished = (page: Page) => page.getByRole("heading", { name: "Ders tamamlandı!" });

// Plays the lesson until the result screen. `right` picks correct answers; otherwise every answer is wrong.
async function play(page: Page, right: boolean) {
  for (let step = 0; step < 80; step++) {
    if (await finished(page).isVisible()) return;
    const match = page.getByTestId("exercise-match");
    const option = page.getByTestId("option").first();
    await expect(match.or(option).or(finished(page)).first()).toBeVisible();
    if (await finished(page).isVisible()) return;

    if (await match.isVisible()) {
      const videos = page.getByTestId("match-video");
      const words = page.getByTestId("match-word");
      const n = await videos.count();
      const ids = await videos.evaluateAll((els) => els.map((e) => e.getAttribute("data-sign-id")));
      for (let i = 0; i < n; i++) {
        const wantId = right ? ids[i] : ids[(i + 1) % n]; // shifting by one is wrong for every pair
        await videos.nth(i).click();
        await page.locator(`[data-testid=match-word][data-sign-id="${wantId}"]`).click();
      }
      expect(await words.count()).toBe(n);
    } else if (right) {
      await page.locator("[data-testid=option][data-correct=true]").click();
    } else {
      await page.locator("[data-testid=option]:not([data-correct=true])").first().click();
    }
    await page.getByRole("button", { name: "Devam" }).click();
  }
  throw new Error("lesson never finished");
}

test("home shows the roadmap with a lesson to start", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "TİD Öğren" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Ders 1/ }).first()).toBeVisible();
});

test("finishing a lesson starts a streak and marks the lesson done after a reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Ders 1/ }).first().click();
  await play(page, true);
  await expect(page.getByTestId("streak")).toHaveText("1");
  await expect(page.getByTestId("misses")).toHaveCount(0);

  await page.getByRole("link", { name: "Ana sayfaya dön" }).click();
  const done = page.locator("[data-lesson-id=alfabe-1]");
  await expect(done).toHaveAttribute("data-done", "true");
  await page.reload();
  await expect(done).toHaveAttribute("data-done", "true");
  await expect(page.getByTestId("home-streak")).toHaveText("1");
});

test("answering everything wrong still ends the lesson, and says so", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/lesson/alfabe-1");
  await play(page, false);
  await expect(page.getByTestId("misses")).toBeVisible();
});

test("an unknown lesson id is a 404", async ({ page }) => {
  const res = await page.goto("/lesson/yok-boyle-bir-ders");
  expect(res?.status()).toBe(404);
});

test.describe("review", () => {
  test("is empty on a fresh start", async ({ page }) => {
    await page.goto("/review");
    await expect(page.getByText("Bugün tekrar yok")).toBeVisible();
  });

  test("replays signs whose review date has arrived", async ({ page }) => {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const card = { due: yesterday, stability: 2, difficulty: 5, scheduled_days: 1, learning_steps: 0, reps: 1, lapses: 0, state: 2, last_review: yesterday };
    const cards = Object.fromEntries(["aile-anne", "aile-baba", "aile-kardes", "aile-dede"].map((id) => [id, card]));
    await page.addInitScript((progress) => localStorage.setItem("tid-ogren:progress", JSON.stringify(progress)), {
      completedLessons: [], streak: 0, lastDay: null, cards,
    });
    await page.goto("/");
    await expect(page.getByRole("link", { name: /Tekrar \(4\)/ })).toBeVisible();
    await page.getByRole("link", { name: /Tekrar \(4\)/ }).click();
    await play(page, true);
    await expect(page.getByTestId("streak")).toHaveText("1");
  });
});

test.describe("leaving a lesson", () => {
  test("quits straight away before any progress", async ({ page }) => {
    await page.goto("/lesson/alfabe-1");
    await page.getByRole("link", { name: "Dersten çık" }).click();
    await expect(page).toHaveURL("/");
  });

  test("asks first once there is progress; staying keeps the lesson, leaving goes home", async ({ page }) => {
    await page.goto("/lesson/alfabe-1");
    await page.locator("[data-testid=option][data-correct=true]").click();
    await page.getByRole("button", { name: "Devam" }).click();

    await page.getByRole("button", { name: "Dersten çık" }).click();
    await expect(page.getByTestId("quit-dialog")).toBeVisible();
    await page.getByRole("button", { name: "Derse devam et" }).click();
    await expect(page.getByTestId("quit-dialog")).toBeHidden();
    await expect(page.getByTestId("option").first()).toBeVisible();

    await page.getByRole("button", { name: "Dersten çık" }).click();
    await page.getByRole("link", { name: "Çık" }).click();
    await expect(page).toHaveURL("/");
  });
});
