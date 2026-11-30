import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { db } from "../src/lib/db";
import * as service from "../src/lib/services";
import { analytics } from "../src/lib/analytics";
import { localDate } from "../src/lib/format";

if (
  process.env.INTEGRATION_TEST_DATABASE !== "true" ||
  !new URL(process.env.DATABASE_URL!).pathname.endsWith("_test")
) {
  throw new Error("Refusing to mutate a non-test database.");
}
let owner: string, product: string, mechanic: string, draft: string;
const today = localDate();
function sale(quantity = 1, status: "DRAFT" | "PAID" = "PAID") {
  return {
    requestKey: randomUUID(),
    customer: "Pelanggan uji",
    discount: 0,
    status,
    method: "CASH",
    tendered: 1000000,
    lines: [
      {
        kind: "product",
        productId: product,
        name: "untrusted client name",
        quantity,
        price: 1,
      },
    ],
  };
}
before(async () => {
  // The database name guard above is mandatory before test-only cleanup.
  await db.$executeRawUnsafe(
    'TRUNCATE "AuditLog", "CashClose", "CashEntry", "WagePayment", "SaleLine", "Sale", "StockMovement", "Product", "Mechanic", "Session", "PasswordReset", "LoginAttempt", "User" CASCADE',
  );
  owner = (
    await db.user.create({
      data: {
        name: "Pemilik uji",
        email: "owner@example.test",
        passwordHash: "not-a-login-hash",
        role: "OWNER",
        status: "ACTIVE",
      },
    })
  ).id;
  product = (
    await service.createProduct(
      {
        sku: "TEST-001",
        name: "Oli uji",
        category: "Oli",
        location: "A-1",
        buyPrice: 20000,
        sellPrice: 30000,
        stock: 10,
        minStock: 2,
        unit: "botol",
      },
      owner,
    )
  ).id;
  mechanic = (
    await service.createMechanic(
      {
        name: "Montir uji",
        specialty: "Servis",
        phone: "",
        dailyMinimum: 35000,
      },
      owner,
    )
  ).id;
});
after(async () => {
  await db.$disconnect();
});

test("draf dan pekerjaan selesai tidak mencatat kas; harga berasal dari server", async () => {
  const result = await service.createSale(sale(2, "DRAFT"), owner);
  draft = result.id;
  assert.equal(result.total, 60000);
  assert.equal(result.lines[0].name, "Oli uji");
  assert.equal(
    (await db.product.findUniqueOrThrow({ where: { id: product } })).stock,
    10,
  );
  assert.equal(await db.cashEntry.count(), 0);
  assert.equal((await service.completeSale(draft, owner)).status, "COMPLETED");
  assert.equal(await db.cashEntry.count(), 0);
});
test("pembayaran bersamaan idempotent: stok dan kas berubah tepat sekali", async () => {
  const results = await Promise.all([
    service.paySale(draft, { method: "CASH", tendered: 60000 }, owner),
    service.paySale(draft, { method: "CASH", tendered: 70000 }, owner),
  ]);
  assert.ok(results.every((s) => s.status === "PAID"));
  assert.equal(
    (await db.product.findUniqueOrThrow({ where: { id: product } })).stock,
    8,
  );
  assert.equal(await db.cashEntry.count({ where: { saleId: draft } }), 1);
  assert.equal(
    await db.stockMovement.count({
      where: { productId: product, kind: "OUT" },
    }),
    1,
  );
});
test("stok tidak cukup membatalkan seluruh nota dan pencatatan kas", async () => {
  const count = await db.sale.count();
  await assert.rejects(service.createSale(sale(9), owner), /Stok/);
  assert.equal(await db.sale.count(), count);
  assert.equal(
    (await db.product.findUniqueOrThrow({ where: { id: product } })).stock,
    8,
  );
});
test("dua kasir tidak dapat menjual stok terakhir dua kali", async () => {
  const result = await Promise.allSettled([
    service.createSale(sale(5), owner),
    service.createSale(sale(5), owner),
  ]);
  assert.equal(result.filter((r) => r.status === "fulfilled").length, 1);
  assert.equal(result.filter((r) => r.status === "rejected").length, 1);
  assert.equal(
    (await db.product.findUniqueOrThrow({ where: { id: product } })).stock,
    3,
  );
});
test("retry requestKey mengembalikan nota yang sama", async () => {
  const input = sale(1);
  const a = await service.createSale(input, owner);
  const b = await service.createSale(input, owner);
  assert.equal(a.id, b.id);
  assert.equal(
    (await db.product.findUniqueOrThrow({ where: { id: product } })).stock,
    2,
  );
});
test("penerimaan stok menghitung biaya rata-rata dan mencatat pengeluaran", async () => {
  const result = await service.receiveStock(
    product,
    { quantity: 2, cost: 40000, supplier: "Supplier uji", note: "" },
    owner,
  );
  assert.equal(result.stock, 4);
  assert.equal(result.buyPrice, 30000);
  assert.equal(
    (
      await db.cashEntry.findFirstOrThrow({
        where: { category: "Pembelian stok" },
      })
    ).amount,
    80000,
  );
});
test("analisis live mengikuti nota lunas, HPP snapshot, dan pengeluaran", async () => {
  // Changing today's catalogue must not remove a past sale's category filter.
  await db.product.update({
    where: { id: product },
    data: { category: "Pelumas" },
  });
  const a = await analytics({ source: "live", from: today, to: today });
  assert.ok(a.categories.includes("Oli"));
  assert.ok(a.categories.includes("Pelumas"));
  assert.equal(a.transactions, 3);
  assert.equal(a.units, 8);
  assert.equal(a.revenue, 240000);
  assert.equal(a.cogs, 160000);
  assert.equal(a.grossProfit, 80000);
  assert.equal(
    a.months.reduce((n, m) => n + m.expense, 0),
    80000,
  );
  assert.equal(
    a.categoryRevenue.reduce((n, c) => n + c.value, 0),
    a.revenue,
  );
});
test("ongkos hari sepi minimum Rp35.000, bonus dan pembayaran tidak berganda", async () => {
  const result = await service.payWage(
    mechanic,
    { date: today, bonus: 5000 },
    owner,
  );
  assert.equal(result.earned, 0);
  assert.equal(result.total, 40000);
  await assert.rejects(
    service.payWage(mechanic, { date: today, bonus: 0 }, owner),
    /sudah dibayar/,
  );
  assert.equal(await db.cashEntry.count({ where: { wageId: result.id } }), 1);
});
test("NOTIFY diterima setelah commit, rollback tidak mengirim perubahan", async () => {
  const listener = new Client({ connectionString: process.env.DATABASE_URL });
  await listener.connect();
  await listener.query("LISTEN workshop_changes");
  let count = 0;
  listener.on("notification", () => count++);
  await service.moveProduct(product, "B-1", owner);
  await new Promise((resolve) => setTimeout(resolve, 100));
  assert.equal(count, 1);
  await assert.rejects(
    service.transaction(async (tx) => {
      await tx.product.update({
        where: { id: product },
        data: { location: "C-1" },
      });
      throw new Error("Rollback test");
    }),
  );
  await new Promise((resolve) => setTimeout(resolve, 100));
  assert.equal(count, 1);
  await listener.end();
});
test("constraint database menolak stok negatif", async () => {
  await assert.rejects(
    db.product.update({ where: { id: product }, data: { stock: -1 } }),
  );
  assert.equal(
    (await db.product.findUniqueOrThrow({ where: { id: product } })).stock,
    4,
  );
});
test("snapshot menghitung seluruh nota di luar batas daftar dan menyaring akses montir", async () => {
  const key = `snapshot-${randomUUID()}`;
  const before = await service.snapshot("OWNER");
  await db.sale.createMany({
    data: Array.from({ length: 501 }, (_, i) => ({
      number: `${key}-${i}`,
      requestKey: `${key}-${i}`,
      customer: "Uji populasi",
      status: "PAID",
      subtotal: 100,
      total: 100,
      tendered: 100,
      userId: owner,
      paidAt: new Date(`${today}T00:05:00+07:00`),
    })),
  });
  try {
    const ownerSnapshot = await service.snapshot("OWNER");
    assert.equal(ownerSnapshot.sales.length, 500);
    const original = before.dailySales.find((row) => row.date === today)!;
    const latest = ownerSnapshot.dailySales.find((row) => row.date === today)!;
    assert.equal(latest.count, original.count + 501);
    assert.equal(latest.revenue, original.revenue + 50100);
    const restricted = await service.snapshot("MECHANIC");
    assert.deepEqual(restricted.sales, []);
    assert.deepEqual(restricted.cash, []);
    assert.deepEqual(restricted.closes, []);
    assert.deepEqual(restricted.dailySales, []);
    assert.ok(restricted.products.every((item) => item.buyPrice === 0));
  } finally {
    await db.sale.deleteMany({ where: { requestKey: { startsWith: key } } });
  }
});
test("tutup kas mengunci mutasi hari ini dan transaksi mundur tanggal", async () => {
  const close = await service.closeCash(
    { date: today, counted: 120000, notes: "Uji penutupan" },
    owner,
  );
  assert.equal(close.expected, 120000);
  assert.equal(close.difference, 0);
  await assert.rejects(service.createSale(sale(1), owner), /ditutup/);
  await assert.rejects(
    service.receiveStock(
      product,
      { quantity: 1, cost: 1000, supplier: "Uji" },
      owner,
    ),
    /ditutup/,
  );
  await assert.rejects(
    service.createCash(
      {
        kind: "EXPENSE",
        category: "Listrik",
        description: "Uji",
        amount: 1000,
        method: "CASH",
        date: "2024-01-01",
      },
      owner,
    ),
    /ditutup/,
  );
  assert.equal(
    (await service.paySale(draft, { method: "CASH", tendered: 60000 }, owner))
      .status,
    "PAID",
  );
});
