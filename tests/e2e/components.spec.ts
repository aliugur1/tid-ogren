import { expect, test, type Page } from "@playwright/test";

const URL = "/dev/components";

// WCAG contrast ratio between an element's text colour and its own background colour
const contrast = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => {
    const rgb = (s: string) => (s.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
    const lin = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    const lum = ([r, g, b]: number[]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    const cs = getComputedStyle(el);
    const a = lum(rgb(cs.color));
    const b = lum(rgb(cs.backgroundColor));
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  });

test.describe("design system components", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(URL);
  });

  test("no horizontal overflow at 430px", async ({ page }) => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`button and sheet text meet WCAG AA (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      for (const id of ["btn-primary", "btn-secondary", "btn-danger", "sheet-correct", "sheet-wrong"]) {
        expect(await contrast(page, `[data-testid=${id}]`), id).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  test("button labels stay on one line", async ({ page }) => {
    for (const id of ["btn-primary", "btn-secondary", "btn-danger"]) {
      const h = (await page.getByTestId(id).boundingBox())!.height;
      expect(h, id).toBeLessThanOrEqual(60);
    }
  });

  test("a button moves down when pressed", async ({ page }) => {
    const btn = page.getByTestId("btn-primary");
    await btn.hover();
    await page.mouse.down();
    await expect.poll(() => btn.evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
    await page.mouse.up();
  });

  test("progress bar exposes its value", async ({ page }) => {
    await expect(page.getByRole("progressbar", { name: "Ders ilerlemesi" })).toHaveAttribute("aria-valuenow", "40");
  });

  test("mascot has an accessible name", async ({ page }) => {
    await expect(page.getByRole("img", { name: /gülen bir el/ })).toBeVisible();
  });

  test.describe("SignVideo", () => {
    test("slow toggle sets playbackRate 0.5 and back", async ({ page }) => {
      const box = page.getByTestId("video-ok");
      const video = box.locator("video");
      const slow = box.getByRole("button", { name: /Yavaş/ });
      await slow.click();
      await expect(slow).toHaveAttribute("aria-pressed", "true");
      expect(await video.evaluate((v: HTMLVideoElement) => v.playbackRate)).toBe(0.5);
      await slow.click();
      await expect(slow).toHaveAttribute("aria-pressed", "false");
      expect(await video.evaluate((v: HTMLVideoElement) => v.playbackRate)).toBe(1);
    });

    test("replay restarts the clip from the beginning", async ({ page }) => {
      const box = page.getByTestId("video-ok");
      const video = box.locator("video");
      await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.readyState)).toBeGreaterThanOrEqual(2);
      await video.evaluate((v: HTMLVideoElement) => { v.currentTime = 1.4; });
      await box.getByRole("button", { name: "Tekrar oynat" }).click();
      await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeLessThan(0.9);
    });

    test("a video that fails to load shows a message and does not break the page", async ({ page }) => {
      const box = page.getByTestId("video-broken");
      await expect(box.getByText("Video yüklenemedi")).toBeVisible();
      await expect(page.getByTestId("video-ok").locator("video")).toBeVisible();
    });

    test("an unverified sign is labelled as a sample", async ({ page }) => {
      await expect(page.getByTestId("video-ok").getByText(/ÖRNEK/)).toBeVisible();
      await expect(page.getByTestId("video-verified").getByText(/ÖRNEK/)).toHaveCount(0);
    });
  });

  test.describe("FeedbackSheet", () => {
    test("correct sheet announces success", async ({ page }) => {
      const sheet = page.getByTestId("sheet-correct");
      await expect(sheet).toHaveAttribute("role", "status");
      await expect(sheet.getByText("Doğru!")).toBeVisible();
    });

    test("wrong sheet shows the right answer", async ({ page }) => {
      const sheet = page.getByTestId("sheet-wrong");
      await expect(sheet.getByText("Yanlış")).toBeVisible();
      await expect(sheet.getByText("Doğru cevap: anne")).toBeVisible();
    });

    test("the continue button calls onContinue", async ({ page }) => {
      await page.getByTestId("sheet-wrong").getByRole("button", { name: "Devam" }).click();
      await expect(page.getByTestId("continues")).toHaveText("1");
    });
  });
});

test("sample hand animation loads, moves, and a missing clip shows an error", async ({ page }) => {
  await page.goto("/dev/components");
  const svg = page.getByTestId("anim-ok").getByTestId("hand-svg");
  await expect(svg).toHaveAttribute("data-ready", "true");
  const joint = svg.locator("polygon").last();
  const a = await joint.getAttribute("points");
  await expect.poll(() => joint.getAttribute("points")).not.toBe(a);
  await expect(page.getByTestId("anim-ok").getByText(/ÖRNEK/)).toBeVisible();
  await expect(page.getByTestId("anim-broken").getByRole("alert")).toContainText("Animasyon yüklenemedi");
});

test("mascot moods have their own accessible names", async ({ page }) => {
  await page.goto("/dev/components");
  await expect(page.locator("[data-mood=sad]")).toHaveAccessibleName(/üzgün/);
  await expect(page.locator("[data-mood=cheer]")).toHaveAccessibleName(/sevinen/);
});

test("with reduced motion the hand starts still and replay plays it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/dev/components");
  const box = page.getByTestId("anim-ok");
  const joint = box.getByTestId("hand-svg").locator("polygon").last();
  await expect(box.getByTestId("hand-svg")).toHaveAttribute("data-ready", "true");
  await expect(joint).toHaveAttribute("points", /.+/); // first frame drawn
  const still = await joint.getAttribute("points");
  await page.waitForTimeout(400);
  expect(await joint.getAttribute("points")).toBe(still);
  await box.getByRole("button", { name: "Tekrar oynat" }).click();
  await expect.poll(() => joint.getAttribute("points")).not.toBe(still);
});
