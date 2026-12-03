import "dotenv/config";
import { chromium, expect as baseExpect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";

const expect = baseExpect.configure({ timeout: 20000 });
const base = process.env.APP_URL || "http://localhost:3000";
const previews = base.endsWith(":3100") ? "docs/previews" : ".work/qa";
const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL || "msedge",
  headless: true,
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "reduce",
});
const page = await context.newPage();
const report = [],
  errors = [];
page.on("pageerror", (error) => errors.push(error.message));
await fs.mkdir(".work/qa", { recursive: true });
try {
  assert.equal(
    (
      await context.request.post(base + "/api/auth/login", {
        data: {
          email: process.env.SEED_ADMIN_EMAIL,
          password: process.env.SEED_ADMIN_PASSWORD,
        },
        headers: { Origin: base },
      })
    ).status(),
    200,
  );
  await page.goto(base + "/dashboard");
  for (const theme of ["clear", "tinted"]) {
    if (theme === "tinted")
      await page.getByRole("button", { name: "Gunakan tema gelap" }).click();
    for (const width of [1440, 834, 390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      const trigger = page.getByRole("button", {
        name: "Buka pesan asisten bengkel",
      });
      await trigger.click();
      const dialog = page.getByRole("dialog", { name: "Asisten bengkel" });
      await expect(dialog).toBeVisible();
      const box = await dialog.boundingBox();
      assert.ok(
        box.x >= 0 &&
          box.x + box.width <= width + 1 &&
          box.y >= 0 &&
          box.y + box.height <= 845,
      );
      assert.ok(
        width > 600
          ? Math.abs(box.x + box.width - (width - 16)) < 1
          : Math.abs(box.width - width) < 1,
      );
      const input = dialog.getByRole("textbox", {
        name: "Pertanyaan untuk asisten",
      });
      const send = dialog.getByRole("button", { name: "Kirim pertanyaan" });
      await expect(send).toBeDisabled();
      await dialog
        .getByRole("button", {
          name: "Barang apa yang perlu direstok?",
          exact: true,
        })
        .click();
      await expect(dialog.locator(".chat-bubble")).toHaveCount(2);
      await expect(
        dialog.getByText("Ringkasan aturan", { exact: true }),
      ).toBeVisible();
      await expect(input).toBeFocused();
      await input.fill("Bagaimana cuaca hari ini?");
      await input.press("Enter");
      await expect(dialog.locator(".chat-bubble")).toHaveCount(4);
      await expect(
        dialog.getByText("Di luar konteks", { exact: true }),
      ).toBeVisible();
      await expect(input).toBeInViewport();
      await expect(send).toBeInViewport();
      const axe = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      assert.deepEqual(
        axe.violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.map((n) => n.target),
        })),
        [],
      );
      await page.keyboard.press("Tab");
      assert.ok(
        await dialog.evaluate((el) => el.contains(document.activeElement)),
      );
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        0,
      );
      await page.screenshot({
        path: `${previews}/message-sidebar-${theme}-${width}.png`,
        caret: "initial",
      });
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      await expect(trigger).toBeFocused();
      report.push({
        theme,
        width,
        sidebar: true,
        messages: 4,
        keyboard: true,
        violations: 0,
        overflow: 0,
      });
      console.log(`PASS message sidebar ${theme} ${width}`);
    }
  }
  // Error path uses a simulated network response, never a fake success reply.
  await page.setViewportSize({ width: 390, height: 420 });
  await page
    .getByRole("button", { name: "Buka pesan asisten bengkel" })
    .click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("textbox")).toBeInViewport();
  await expect(
    dialog.getByRole("button", { name: "Kirim pertanyaan" }),
  ).toBeInViewport();
  await page.route("**/api/assistant", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ error: "Layanan sedang tidak tersedia." }),
    }),
  );
  await dialog.getByRole("textbox").fill("Ringkas kondisi bengkel");
  await dialog.getByRole("button", { name: "Kirim pertanyaan" }).click();
  await expect(dialog.getByRole("alert")).toBeVisible();
  await expect(dialog.getByRole("textbox")).toHaveValue(
    "Ringkas kondisi bengkel",
  );
  await page.unroute("**/api/assistant");
  await dialog.getByRole("button", { name: "Kirim pertanyaan" }).click();
  await expect(
    dialog.getByText("Ringkasan aturan", { exact: true }),
  ).toBeVisible();
  await dialog.getByRole("button", { name: "Tutup dialog" }).click();
  await page.getByRole("button", { name: /^Notifikasi:/ }).click();
  await expect(page.locator(".modal-sidebar")).toBeVisible();
  await page.keyboard.press("Escape");
  assert.equal(errors.length, 0);
} finally {
  await fs.writeFile(
    ".work/qa/message-sidebar-report.json",
    JSON.stringify({ report, errors }, null, 2),
  );
  await browser.close();
}
