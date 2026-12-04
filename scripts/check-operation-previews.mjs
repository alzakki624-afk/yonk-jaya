import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { chromium, expect } from "@playwright/test";

const base = process.env.APP_URL;
if (
  base !== "http://localhost:3100" ||
  !new URL(process.env.DATABASE_URL).pathname.endsWith("_ui_test") ||
  process.env.SEED_ADMIN_EMAIL !== "admin@example.test"
) throw new Error("Run through the isolated UI fixture.");

const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL || "msedge",
});
const captures = [];
try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 1440 ? 1000 : 844 },
      reducedMotion: "reduce",
      serviceWorkers: "block",
    });
    const page = await context.newPage();
    const capture = async (name, options = {}) => {
      const file = `${name}-${width}.png`;
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: "docs/previews/" + file, ...options });
      captures.push(file);
    };
    // Keep the first server-rendered frame visible while its illustration loads.
    const chunks = "**/_next/static/**/*.js*";
    await page.route(chunks, (route) => route.abort());
    await page.goto(base + "/login");
    await expect(page.locator(".startup-splash")).toBeVisible();
    await page.locator(".startup-splash img").evaluate((image) => image.decode());
    await capture("splash");
    await page.unroute(chunks);

    const login = await context.request.post(base + "/api/auth/login", {
      data: {
        email: process.env.SEED_ADMIN_EMAIL,
        password: process.env.SEED_ADMIN_PASSWORD,
      },
      headers: { Origin: base },
    });
    assert.equal(login.status(), 200);
    await page.goto(base + "/keuangan");
    await page.locator(".filter-bar").getByRole("button", { name: "Unduh laporan" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByLabel("Format file")).toHaveValue("pdf");
    await expect(dialog.getByLabel("Format file").locator("option")).toHaveCount(3);
    await capture("ekspor-laporan");

    await page.goto(base + "/montir");
    await page.locator(".master-row").first().click();
    await page.getByRole("button", { name: "Ubah profil" }).click();
    await dialog.getByLabel("Siklus pembayaran").selectOption("MONTHLY");
    await expect(dialog.getByLabel("Minimum bulanan (Rp)")).toBeVisible();
    await capture("pengaturan-ongkos-bulanan");

    await page.goto(base + "/dashboard");
    const bell = page.getByRole("button", { name: /^Notifikasi:/ });
    await bell.click();
    await expect(dialog.getByLabel("Filter pemberitahuan")).toBeVisible();
    await expect(dialog.getByText("Operasional", { exact: true }).first()).toBeVisible();
    await capture("kotak-pemberitahuan");

    // Validate the real local dialog and destination without loading remote business data.
    await page.route("https://dashboard-bengkel-terus-jaya.streamlit.app/**", (route) => route.abort());
    await page.goto(base + "/analisis");
    await page.getByRole("button", { name: "Dashboard Streamlit", exact: true }).click();
    const link = dialog.getByRole("link", { name: "Buka di tab baru" });
    await expect(link).toHaveAttribute("href", /^https:\/\/dashboard-bengkel-terus-jaya\.streamlit\.app\//);
    const frame = dialog.locator("iframe");
    await expect(frame).toHaveAttribute("src", /embed=true/);
    // Publish only the local header, navigation and surrounding page.
    const bounds = await frame.boundingBox();
    assert.ok(bounds && bounds.y > 0);
    await capture("navigasi-streamlit", {
      clip: { x: 0, y: 0, width, height: Math.floor(bounds.y) },
    });
    await context.close();
  }
  await writeFile(".work/qa/operation-previews.json", JSON.stringify({ captures }, null, 2));
  console.log(`PASS ${captures.length} operational previews using synthetic fixtures`);
} finally {
  await browser.close();
}
