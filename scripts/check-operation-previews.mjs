import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { chromium, expect } from "@playwright/test";

const base = process.env.APP_URL;
if (
  base !== "http://localhost:3100" ||
  !new URL(process.env.DATABASE_URL).pathname.endsWith("_ui_test") ||
  process.env.SEED_ADMIN_EMAIL !== "admin@example.test"
)
  throw new Error("Run through the isolated UI fixture.");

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
    await page
      .locator(".startup-splash img")
      .evaluate((image) => image.decode());
    await capture("splash");
    await page.reload();
    await expect(page.locator(".startup-splash")).toBeHidden();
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
    for (const screen of [320, 390, 834, 1440]) {
      await page.setViewportSize({ width: screen, height: 900 });
      const boxes = await page
        .locator(".finance-method-actions > *")
        .evaluateAll((controls) =>
          controls.map((control) => {
            const box = control.getBoundingClientRect();
            return {
              center: box.y + box.height / 2,
              left: box.left,
              right: box.right,
            };
          }),
        );
      assert.equal(boxes.length, 3);
      for (let i = 1; i < boxes.length; i++) {
        assert.ok(Math.abs(boxes[0].center - boxes[i].center) < 2);
        assert.ok(
          boxes[i - 1].right <= boxes[i].left && boxes[i].right <= screen,
        );
      }
    }
    await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
    await page
      .locator(".filter-bar")
      .getByRole("button", { name: "Unduh laporan" })
      .click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByLabel("Format file")).toHaveValue("pdf");
    await expect(
      dialog.getByLabel("Format file").locator("option"),
    ).toHaveCount(3);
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
    await expect(
      dialog.getByText("Operasional", { exact: true }).first(),
    ).toBeVisible();
    await capture("kotak-pemberitahuan");

    // Validate the real local dialog and destination without loading remote business data.
    await page.route(
      "https://dashboard-bengkel-terus-jaya.streamlit.app/**",
      (route) => route.abort(),
    );
    await page.goto(base + "/analisis");
    await page
      .getByRole("button", { name: "Dashboard Streamlit", exact: true })
      .click();
    const link = dialog.getByRole("link", { name: "Buka di tab baru" });
    await expect(link).toHaveAttribute(
      "href",
      /^https:\/\/dashboard-bengkel-terus-jaya\.streamlit\.app\//,
    );
    const frame = dialog.locator("iframe");
    await expect(frame).toHaveAttribute("src", /embed=true/);
    // Publish only the local header, navigation and surrounding page.
    const bounds = await frame.boundingBox();
    assert.ok(bounds && bounds.y > 0);
    await capture("navigasi-streamlit", {
      clip: { x: 0, y: 0, width, height: Math.floor(bounds.y) },
    });
    if (width === 390) {
      await page.goto(base + "/pengaturan");
      const svg = Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><circle cx="32" cy="32" r="28" fill="navy"/></svg>',
      );
      for (const [name, scope] of [
        ["Foto profil saya", "profile"],
        ["Foto profil bengkel", "workshop"],
      ]) {
        const group = page.getByRole("group", { name, exact: true });
        await group
          .getByLabel(name, { exact: true })
          .setInputFiles({
            name: "foto.svg",
            mimeType: "image/svg+xml",
            buffer: svg,
          });
        await group.getByRole("button", { name: "Simpan foto" }).click();
        await expect(
          group.getByRole("button", { name: "Hapus foto" }),
        ).toBeVisible();
        const image = await context.request.get(base + "/api/photos/" + scope);
        assert.equal(image.status(), 200);
        assert.equal(image.headers()["content-type"], "image/webp");
        assert.equal((await image.body()).subarray(8, 12).toString(), "WEBP");
        await group.getByRole("button", { name: "Hapus foto" }).click();
        await expect(
          group.getByRole("button", { name: "Hapus foto" }),
        ).toHaveCount(0);
      }
    }
    await context.close();
  }
  await writeFile(
    ".work/qa/operation-previews.json",
    JSON.stringify({ captures }, null, 2),
  );
  console.log(
    `PASS ${captures.length} operational previews using synthetic fixtures`,
  );
} finally {
  await browser.close();
}
