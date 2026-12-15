import assert from "node:assert/strict";
import { test } from "node:test";
import {
  matchesWorkload,
  recentUnpaidInvoice,
  reviewCloses,
} from "../src/lib/workshop-handoff";

test("montir tersedia hanya jika tidak ada antrean atau pekerjaan aktif", () => {
  const idle = { waiting: 0, working: 0, finishing: 0 };
  assert.ok(matchesWorkload(idle, "available"));
  for (const key of Object.keys(idle)) {
    assert.equal(matchesWorkload(idle, key), false);
    const busy = { ...idle, [key]: 1 };
    assert.equal(matchesWorkload(busy, "available"), false);
    assert.ok(matchesWorkload(busy, key));
  }
  const mixed = { waiting: 2, working: 1, finishing: 3 };
  assert.ok(matchesWorkload(mixed, "waiting"));
  assert.ok(matchesWorkload(mixed, "finishing"));
});

test("peringatan kendaraan hanya mengambil nota belum lunas dari nomor lengkap", () => {
  const records = [
    { status: "VOID", plate: "D-123-A" },
    { status: "PAID", plate: "D123A" },
    { status: "COMPLETED", plate: "D 123 A" },
    { status: "DRAFT", plate: "D 123 AB" },
    { status: "DRAFT", plate: "" },
  ] as const;
  assert.equal(recentUnpaidInvoice(records, "d-123-a"), records[2]);
  assert.equal(recentUnpaidInvoice(records, "D.123 AB"), records[3]);
  for (const value of ["D 12", "D 123", "D 123 ABC", " ", "-", ""]) {
    assert.equal(recentUnpaidInvoice(records, value), undefined);
  }
  assert.equal(recentUnpaidInvoice(records.slice(0, 2), "D123A"), undefined);
});

test("penutupan kas yang kurang dan lebih tidak saling meniadakan", () => {
  const short = { difference: -10000 };
  const over = { difference: 10000 };
  const matching = { difference: 0 };
  const closes = [short, over, matching];
  assert.deepEqual(reviewCloses(closes, "unbalanced"), [short, over]);
  assert.deepEqual(reviewCloses(closes, "short"), [short]);
  assert.deepEqual(reviewCloses(closes, "over"), [over]);
  assert.deepEqual(reviewCloses(closes, "all"), [short, over, matching]);
});
