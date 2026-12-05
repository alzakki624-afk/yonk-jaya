import { randomUUID } from "node:crypto";
import { db } from "./db";
import { withRowActor } from "./row-access";
import { AppError } from "./errors";
import { dayBounds, localDate } from "./format";
import type { User } from "./types";

/** Only allowed fields enter the model context. The model never receives DB credentials. */
export async function assistantRequest(user: User, prompt: string) {
  if (
    !/stok|barang|bengkel|servis|montir|nota|jual|kas|oli|sparepart|bundling|rak|pengeluaran|pendapatan|pekerjaan|ongkos|gaji/i.test(
      prompt,
    )
  )
    return {
      mode: "out-of-scope",
      answer:
        "Saya membantu pekerjaan bengkel sesuai akses akun Anda. Pilih salah satu pertanyaan yang tersedia untuk mulai.",
    };
  const actor = await db.user.findFirst({
    where: { id: user.id, status: "ACTIVE" },
    select: { role: true, mechanicId: true },
  });
  if (!actor) throw new AppError("Akun tidak aktif.", 403);
  if (
    actor.role === "MECHANIC" &&
    /keuangan|laba|profit|omzet|pendapatan|pengeluaran|gaji (?:orang|montir lain)|ongkos (?:orang|montir lain)/i.test(
      prompt,
    )
  )
    return {
      mode: "out-of-scope",
      answer:
        "Akun montir dapat memeriksa stok, lokasi, pekerjaan, dan ongkos milik sendiri. Ringkasan keuangan bengkel dikelola oleh pemilik dan kasir.",
    };
  const products = await db.product.findMany({
    where: { active: true, stock: { lte: db.product.fields.minStock } },
    select: { name: true, stock: true, minStock: true, location: true },
    orderBy: { stock: "asc" },
    take: 50,
  });
  const work =
    actor.role === "MECHANIC" && actor.mechanicId
      ? await db.saleLine.findMany({
          where: {
            mechanicId: actor.mechanicId,
            sale: {
              status: { not: "VOID" },
              createdAt: dayBounds(localDate()),
            },
          },
          select: {
            name: true,
            quantity: true,
            wage: true,
            sale: { select: { status: true } },
          },
          take: 50,
        })
      : [];
  const ownWages =
    actor.role === "MECHANIC" && actor.mechanicId
      ? await db.wagePayment.findMany({
          where: { mechanicId: actor.mechanicId },
          select: { date: true, periodStart: true, total: true, cycle: true },
          orderBy: { date: "desc" },
          take: 5,
        })
      : [];
  // Unavailable models do not produce fabricated recommendations or predictions.
  if (!process.env.MODEL_EXECUTABLE)
    return {
      mode: "fallback",
      answer: `Ringkasan aturan: ${products.length}${products.length === 50 ? "+" : ""} barang berada di batas minimum. ${products
        .slice(0, 3)
        .map((p) => `${p.name}: ${p.stock} unit di ${p.location}`)
        .join(
          ". ",
        )}${actor.role === "MECHANIC" ? ` Pekerjaan Anda hari ini: ${work.length}. ${ownWages[0] ? `Pembayaran terakhir periode ${ownWages[0].periodStart} sampai ${ownWages[0].date}.` : "Belum ada pembayaran ongkos tercatat."}` : ""} Model AI belum tersedia. Periksa data operasional sebelum mengambil keputusan.`,
    };
  const cash =
    actor.role !== "MECHANIC"
      ? await db.cashEntry.groupBy({
          by: ["kind"],
          where: { date: localDate() },
          _sum: { amount: true },
        })
      : [];
  const sales =
    actor.role !== "MECHANIC"
      ? await db.sale.groupBy({
          by: ["status"],
          where: { createdAt: dayBounds(localDate()) },
          _count: true,
          _sum: { total: true },
        })
      : [];
  const job = await withRowActor(user.id, async (tx) => {
    await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtextextended(${user.id}, 4821))`;
    if (
      (await tx.modelJob.count({
        where: {
          userId: user.id,
          eventKey: { startsWith: "question:" },
          status: { in: ["PENDING", "RUNNING"] },
        },
      })) >= 3
    )
      throw new AppError(
        "Masih ada pertanyaan yang diproses. Tunggu hasil sebelumnya.",
        429,
      );
    return tx.modelJob.create({
      data: {
        userId: user.id,
        eventKey: "question:" + randomUUID(),
        input: {
          version: "1",
          actor,
          prompt,
          context: {
            lowStock: products,
            ownWork: work,
            ownWages,
            cash,
            sales,
            date: localDate(),
          },
        },
      },
      select: { id: true },
    });
  });
  return {
    mode: "queued",
    jobId: job.id,
    answer: "Pertanyaan sedang diproses oleh model lokal.",
  };
}
export async function assistantResult(userId: string, id: string) {
  const job = await withRowActor(userId, (tx) =>
    tx.modelJob.findFirst({
      where: { id, userId, eventKey: { startsWith: "question:" } },
      select: { status: true, output: true },
    }),
  );
  if (!job) throw new AppError("Percakapan tidak ditemukan.", 404);
  return job;
}
