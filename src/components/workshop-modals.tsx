"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Banknote,
  CreditCard,
  QrCode,
  MapPin,
  Package,
  ArrowRight,
  Send,
  Sparkles,
  Printer,
  Download,
  ShieldCheck,
  Info,
} from "lucide-react";
import { useWorkshop, type ModalRequest } from "./workshop";
import { Modal, Button, Field, FormError, Badge } from "./ui";
import { api } from "@/lib/client";
import { money, dateLabel, timeLabel } from "@/lib/format";
import { dailyWage } from "@/lib/business";
import type { Product, Sale } from "@/lib/types";

function ActionForm({
  children,
  action,
  label = "Simpan",
  danger = false,
  stay = false,
}: {
  children: ReactNode;
  action: (form: FormData) => Promise<unknown>;
  label?: string;
  danger?: boolean;
  stay?: boolean;
}) {
  const { close, refresh, notify } = useWorkshop();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        setBusy(true);
        setError("");
        try {
          await action(form);
          await refresh();
          notify("Perubahan berhasil disimpan.");
          if (!stay) close();
        } catch (e) {
          setError((e as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      {children}
      <FormError error={error} />
      <div className="modal-footer">
        <Button type="button" disabled={busy} onClick={close}>
          Batal
        </Button>
        <Button
          type="submit"
          busy={busy}
          variant={danger ? "danger" : "primary"}
        >
          {label}
        </Button>
      </div>
    </form>
  );
}
const values = (form: FormData) => Object.fromEntries(form.entries());
export function BusinessModals({ request }: { request: ModalRequest }) {
  const { data, user, close } = useWorkshop();
  const { kind, product, sale, mechanic } = request;
  if (kind === "product")
    return (
      <Modal
        title={product ? "Ubah barang" : "Tambah barang baru"}
        description="Informasi yang jelas membantu tim menemukan sparepart lebih cepat."
        onClose={close}
      >
        <ProductForm product={product} />
      </Modal>
    );
  if (kind === "receive" && product)
    return (
      <Modal
        title="Catat barang masuk"
        description={`${product.name} · ${product.sku}`}
        onClose={close}
      >
        <ReceiveForm product={product} />
      </Modal>
    );
  if (kind === "move" && product)
    return (
      <Modal
        title="Pindahkan lokasi barang"
        description="Pemindahan mengubah lokasi, tanpa mengubah jumlah stok."
        onClose={close}
      >
        <ActionForm
          label="Simpan lokasi baru"
          action={(f) => api(`products/${product.id}/move`, "POST", values(f))}
        >
          <div className="info-box mb-5">
            <MapPin size={18} />
            <p>
              <strong>{product.name}</strong>
              <br />
              Lokasi saat ini: {product.location}
            </p>
          </div>
          <Field label="Lokasi tujuan">
            <input
              required
              name="location"
              list="locations"
              placeholder="Contoh: Rak A-2"
              maxLength={60}
            />
            <datalist id="locations">
              {[...new Set(data.products.map((p) => p.location))]
                .sort()
                .map((x) => (
                  <option key={x}>{x}</option>
                ))}
            </datalist>
          </Field>
        </ActionForm>
      </Modal>
    );
  if (kind === "delete-product" && product)
    return (
      <Modal
        title="Arsipkan barang ini?"
        description="Riwayat transaksi tetap disimpan. Barang yang diarsipkan tidak tampil di katalog."
        onClose={close}
      >
        {product.stock > 0 ? (
          <>
            <div className="info-box warning">
              <Info size={18} />
              <p>
                {product.name} masih memiliki {product.stock} {product.unit}.
                Barang hanya dapat diarsipkan setelah stok habis.
              </p>
            </div>
            <div className="modal-footer">
              <Button variant="primary" onClick={close}>
                Kembali ke barang
              </Button>
            </div>
          </>
        ) : (
          <ActionForm
            label="Arsipkan barang"
            danger
            action={() => api(`products/${product.id}`, "DELETE")}
          >
            <p className="small">
              <strong>{product.name}</strong>
              <br />
              Kode: {product.sku}
            </p>
          </ActionForm>
        )}
      </Modal>
    );
  if (kind === "history" && product)
    return (
      <Modal
        title="Riwayat pergerakan stok"
        description={`${product.name} · 20 perubahan terakhir`}
        onClose={close}
      >
        <StockHistory product={product} />
      </Modal>
    );
  if (kind === "rack-map")
    return (
      <Modal
        title="Peta lokasi penyimpanan"
        description="Peta skematis berdasarkan label lokasi. Susunan fisik perlu divalidasi bersama bengkel."
        wide
        onClose={close}
      >
        <RackMap initial={product?.location} />
      </Modal>
    );
  if (kind === "mechanic")
    return (
      <Modal
        title="Tambah montir"
        description="Ongkos dihitung dari pekerjaan pada nota lunas, dengan minimum harian."
        onClose={close}
      >
        <ActionForm
          label="Simpan montir"
          action={(f) => api("mechanics", "POST", values(f))}
        >
          <div className="stack">
            <Field label="Nama montir">
              <input
                name="name"
                required
                placeholder="Nama lengkap"
                maxLength={80}
              />
            </Field>
            <Field label="Keahlian utama">
              <input
                name="specialty"
                required
                placeholder="Contoh: Mesin & servis umum"
                maxLength={80}
              />
            </Field>
            <Field label="Nomor telepon (opsional)">
              <input
                name="phone"
                type="tel"
                placeholder="08xxxxxxxxxx"
                maxLength={20}
              />
            </Field>
            <Field
              label="Minimum ongkos harian (Rp)"
              hint="Kebijakan dari use case: Rp35.000 pada hari sepi."
            >
              <input
                name="dailyMinimum"
                type="number"
                min="0"
                max="100000000"
                defaultValue="35000"
                required
              />
            </Field>
          </div>
        </ActionForm>
      </Modal>
    );
  if (kind === "wage" && mechanic) {
    const earned = mechanic.lines.reduce((n, l) => n + l.wage, 0);
    return (
      <Modal
        title="Bayar ongkos montir"
        description={`${mechanic.name} · ${dateLabel(data.today)}`}
        onClose={close}
      >
        <WageForm
          mechanicId={mechanic.id}
          earned={earned}
          minimum={mechanic.dailyMinimum}
        />
      </Modal>
    );
  }
  if (kind === "cash")
    return (
      <Modal
        title="Catat transaksi kas"
        description="Penjualan, pembelian stok, dan ongkos montir dicatat otomatis dari modulnya."
        onClose={close}
      >
        <ActionForm
          label="Simpan transaksi"
          action={(f) => api("cash", "POST", values(f))}
        >
          <div className="form-grid">
            <Field label="Jenis transaksi">
              <select name="kind">
                <option value="EXPENSE">Pengeluaran</option>
                <option value="INCOME">Pemasukan lain</option>
              </select>
            </Field>
            <Field label="Tanggal">
              <input
                name="date"
                type="date"
                required
                defaultValue={data.today}
                max={data.today}
              />
            </Field>
            <Field label="Kategori">
              <select name="category">
                {[
                  "Operasional",
                  "Listrik",
                  "Air",
                  "Sewa",
                  "Peralatan",
                  "Modal masuk",
                  "Lainnya",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </Field>
            <Field label="Metode">
              <select name="method">
                <option value="CASH">Tunai</option>
                <option value="TRANSFER">Transfer</option>
                <option value="QRIS">QRIS (pencatatan)</option>
              </select>
            </Field>
            <Field label="Nominal (Rp)">
              <input
                name="amount"
                type="number"
                min="1"
                max="1000000000"
                required
                placeholder="0"
              />
            </Field>
            <div className="field-full">
              <Field label="Keterangan">
                <textarea
                  name="description"
                  required
                  placeholder="Jelaskan keperluan transaksi"
                  maxLength={300}
                />
              </Field>
            </div>
          </div>
        </ActionForm>
      </Modal>
    );
  if (kind === "close-cash") {
    const expected = data.cash
      .filter((e) => e.method === "CASH" && e.date <= data.today)
      .reduce((n, e) => n + (e.kind === "INCOME" ? e.amount : -e.amount), 0);
    return (
      <Modal
        title="Tutup kas hari ini"
        description="Cocokkan saldo tunai tercatat dengan uang fisik di kas."
        onClose={close}
      >
        <ActionForm
          label="Konfirmasi tutup kas"
          action={(f) =>
            api("cash/close", "POST", { ...values(f), date: data.today })
          }
        >
          <div className="form-summary mb-5">
            <span>Saldo tunai tercatat</span>
            <strong>{money(expected)}</strong>
          </div>
          <div className="stack">
            <Field label="Jumlah uang fisik (Rp)">
              <input
                required
                name="counted"
                type="number"
                min="0"
                max="1000000000"
                placeholder="Hasil hitung uang fisik"
              />
            </Field>
            <Field label="Catatan selisih / penutupan">
              <textarea
                name="notes"
                required
                placeholder="Jelaskan bila ada perbedaan saldo"
                maxLength={500}
              />
            </Field>
            <div className="info-box warning">
              <ShieldCheck size={18} />
              <p>
                Setelah ditutup, transaksi yang memengaruhi kas tanggal ini akan
                ditolak. Tutup kas setelah seluruh pembayaran hari ini selesai.
              </p>
            </div>
          </div>
        </ActionForm>
      </Modal>
    );
  }
  if (kind === "export")
    return (
      <Modal
        title="Ekspor laporan kas"
        description="Unduh CSV UTF-8 yang dapat dibuka di Microsoft Excel dan Google Sheets."
        onClose={close}
      >
        <form action="/api/export" method="get" target="_blank">
          <div className="form-grid">
            <Field label="Tanggal mulai">
              <input
                name="from"
                type="date"
                required
                defaultValue={data.today.slice(0, 7) + "-01"}
              />
            </Field>
            <Field label="Tanggal akhir">
              <input name="to" type="date" required defaultValue={data.today} />
            </Field>
            <div className="field-full">
              <Field label="Isi laporan">
                <select name="kind">
                  <option value="all">Seluruh pemasukan & pengeluaran</option>
                  <option value="INCOME">Pemasukan</option>
                  <option value="EXPENSE">Pengeluaran</option>
                </select>
              </Field>
            </div>
          </div>
          <div className="modal-footer">
            <Button type="button" onClick={close}>
              Tutup
            </Button>
            <Button type="submit" variant="primary">
              <Download size={16} />
              Unduh laporan CSV
            </Button>
          </div>
        </form>
      </Modal>
    );
  if (kind === "complete" && sale)
    return (
      <Modal
        title="Tandai pekerjaan selesai?"
        description="Nota tetap menunggu pembayaran. Stok dan kas diperbarui saat pelunasan."
        onClose={close}
      >
        <ActionForm
          label="Pekerjaan sudah selesai"
          action={() => api(`sales/${sale.id}/complete`, "POST", {})}
        >
          <div className="form-summary">
            <span>{sale.customer}</span>
            <strong>{money(sale.total)}</strong>
          </div>
        </ActionForm>
      </Modal>
    );
  if (kind === "payment" && sale)
    return (
      <Modal
        title="Pembayaran nota"
        description={`${sale.customer} · ${sale.number}`}
        onClose={close}
      >
        <ExistingPayment sale={sale} />
      </Modal>
    );
  if (kind === "discard" && sale)
    return (
      <Modal
        title="Batalkan draf nota?"
        description="Draf yang dibatalkan tetap tersimpan sebagai riwayat. Stok tidak berubah."
        onClose={close}
      >
        <ActionForm
          label="Batalkan draf"
          danger
          action={() => api(`sales/${sale.id}`, "DELETE")}
        >
          <div className="form-summary">
            <span>{sale.customer}</span>
            <strong>{money(sale.total)}</strong>
          </div>
        </ActionForm>
      </Modal>
    );
  if (kind === "receipt" && sale)
    return (
      <Modal
        title="Nota transaksi"
        description={
          sale.status === "PAID"
            ? "Pembayaran berhasil. Nota dapat dicetak melalui browser."
            : "Ini adalah draf, bukan bukti pembayaran."
        }
        onClose={close}
      >
        <Receipt sale={sale} />
        <div className="modal-footer">
          <Button onClick={close}>Tutup nota</Button>
          <Button variant="primary" onClick={() => window.print()}>
            <Printer size={16} />
            Cetak / simpan PDF
          </Button>
        </div>
      </Modal>
    );
  if (kind === "assistant" && user.role !== "MECHANIC")
    return (
      <Modal
        title="Asisten bengkel"
        description="Bantu membaca kondisi stok dan operasional. Keputusan tetap di tangan Anda."
        side
        onClose={close}
      >
        <Assistant />
      </Modal>
    );
  return null;
}
function ProductForm({ product }: { product?: Product }) {
  const [buy, setBuy] = useState(product?.buyPrice ?? 0);
  const [sell, setSell] = useState(product?.sellPrice ?? 0);
  return (
    <ActionForm
      label={product ? "Simpan perubahan" : "Simpan barang"}
      action={(f) =>
        api(
          product ? `products/${product.id}` : "products",
          product ? "PATCH" : "POST",
          values(f),
        )
      }
    >
      <fieldset className="form-section">
        <legend>01 · INFORMASI BARANG</legend>
        <div className="form-grid">
          <Field label="Kode barang">
            <input
              name="sku"
              required
              maxLength={40}
              defaultValue={product?.sku}
              placeholder="BRG-001"
              pattern="[a-zA-Z0-9_-]+"
            />
          </Field>
          <Field label="Nama barang">
            <input
              name="name"
              required
              maxLength={120}
              defaultValue={product?.name}
              placeholder="Nama sparepart"
            />
          </Field>
          <Field label="Kategori">
            <input
              name="category"
              required
              maxLength={60}
              defaultValue={product?.category}
              placeholder="Contoh: Oli"
              list="category-list"
            />
            <datalist id="category-list">
              {[
                "Oli",
                "Mesin",
                "Cvt",
                "Kelistrikan",
                "Ban",
                "Rem",
                "Aki",
                "Spare Part Umum",
                "Seal & Paking",
                "Suspensi",
                "Filter",
              ].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </datalist>
          </Field>
          <Field label="Satuan">
            <select name="unit" defaultValue={product?.unit ?? "pcs"}>
              {["pcs", "botol", "set", "liter", "pasang"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </Field>
        </div>
      </fieldset>
      <fieldset className="form-section">
        <legend>02 · HARGA</legend>
        <div className="form-grid">
          <Field label="Harga beli / modal (Rp)">
            <input
              name="buyPrice"
              type="number"
              required
              min="0"
              max="1000000000"
              value={buy}
              onChange={(e) => setBuy(Number(e.target.value))}
            />
          </Field>
          <Field label="Harga jual (Rp)">
            <input
              name="sellPrice"
              type="number"
              required
              min="0"
              max="1000000000"
              value={sell}
              onChange={(e) => setSell(Number(e.target.value))}
            />
          </Field>
        </div>
        <p className="small muted mt-3">
          Margin kotor per unit:{" "}
          {sell
            ? (((sell - buy) / sell) * 100).toFixed(1).replace(".", ",")
            : "0"}
          % · {money(sell - buy)}
        </p>
      </fieldset>
      <fieldset className="form-section">
        <legend>03 · STOK & LOKASI</legend>
        <div className="form-grid">
          <Field
            label={product ? "Stok saat ini" : "Stok awal"}
            hint={
              product ? "Gunakan Barang masuk untuk menambah stok." : undefined
            }
          >
            <input
              name="stock"
              type="number"
              required
              min="0"
              max="1000000"
              defaultValue={product?.stock ?? 0}
              readOnly={!!product}
            />
          </Field>
          <Field label="Batas minimum">
            <input
              name="minStock"
              type="number"
              required
              min="0"
              max="100000"
              defaultValue={product?.minStock ?? 5}
            />
          </Field>
          <div className="field-full">
            <Field label="Lokasi penyimpanan">
              <input
                name="location"
                required
                maxLength={60}
                defaultValue={product?.location}
                placeholder="Contoh: Rak A-2"
              />
            </Field>
          </div>
        </div>
      </fieldset>
    </ActionForm>
  );
}
function ReceiveForm({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const [cost, setCost] = useState(product.buyPrice);
  return (
    <ActionForm
      label="Catat barang masuk"
      action={(f) => api(`products/${product.id}/receive`, "POST", values(f))}
    >
      <div className="form-grid">
        <Field label="Jumlah diterima">
          <input
            name="quantity"
            type="number"
            min="1"
            max="100000"
            required
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
          />
        </Field>
        <Field label="Harga beli per unit (Rp)">
          <input
            name="cost"
            type="number"
            min="0"
            max="1000000000"
            required
            value={cost}
            onChange={(e) => setCost(Number(e.target.value))}
          />
        </Field>
        <div className="field-full">
          <Field label="Supplier / pemasok">
            <input
              name="supplier"
              required
              maxLength={120}
              placeholder="Nama pemasok"
            />
          </Field>
        </div>
        <div className="field-full">
          <Field label="Catatan penerimaan (opsional)">
            <textarea
              name="note"
              maxLength={300}
              placeholder="Nomor nota pembelian atau catatan barang"
            />
          </Field>
        </div>
      </div>
      <div className="form-summary">
        <span>
          Stok: {product.stock} <ArrowRight className="inline mx-2" size={13} />
          {product.stock + qty}
          <small className="block">Biaya otomatis masuk buku kas</small>
        </span>
        <strong>{money(qty * cost)}</strong>
      </div>
    </ActionForm>
  );
}
function StockHistory({ product }: { product: Product }) {
  const [filter, setFilter] = useState("all");
  const movements = product.movements.filter(
    (m) =>
      filter === "all" || (filter === "in" ? m.quantity > 0 : m.quantity < 0),
  );
  return (
    <>
      <div className="tabs mb-6">
        {[
          ["all", "Semua"],
          ["in", "Masuk"],
          ["out", "Keluar"],
        ].map(([id, label]) => (
          <button
            className={filter === id ? "active" : ""}
            key={id}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="timeline-list">
        {movements.map((m) => (
          <div className="timeline-entry" key={m.id}>
            <div className="row space-between">
              <strong>
                {m.kind === "MOVE"
                  ? "Pindah lokasi"
                  : m.kind === "INITIAL"
                    ? "Stok awal"
                    : m.quantity > 0
                      ? "Barang masuk"
                      : "Barang keluar"}
              </strong>
              <span className="history-amount">
                {m.quantity > 0 ? "+" : ""}
                {m.quantity}
              </span>
            </div>
            <p>{m.note}</p>
            <small>
              {dateLabel(m.createdAt)} · {timeLabel(m.createdAt)} · Saldo{" "}
              {m.stockAfter}
            </small>
          </div>
        ))}
        {!movements.length && (
          <p className="muted small">Belum ada pergerakan pada filter ini.</p>
        )}
      </div>
    </>
  );
}
function RackMap({ initial }: { initial?: string }) {
  const { data, open, user } = useWorkshop();
  const locations = [
    ...new Set([
      "Etalase Depan",
      "Laci 1",
      "Laci 2",
      "Laci 3",
      "Rak A-1",
      "Rak A-2",
      "Rak A-3",
      "Rak B-1",
      "Rak B-2",
      "Rak B-3",
      "Rak C-1",
      "Rak C-2",
      "Rak D-1",
      "Rak D-2",
      "Gudang",
      ...data.products.map((p) => p.location),
    ]),
  ];
  const [selected, setSelected] = useState(initial ?? locations[0]);
  const items = data.products.filter((p) => p.location === selected);
  return (
    <div className="ink-panel p-5">
      <div className="rack-grid">
        {locations.map((l) => (
          <button
            key={l}
            className={`rack ${selected === l ? "active" : ""}`}
            onClick={() => setSelected(l)}
          >
            <BoxesIcon />
            <strong>{l}</strong>
            <small>
              {data.products.filter((p) => p.location === l).length} jenis
              barang
            </small>
          </button>
        ))}
      </div>
      <div className="rack-entrance">Area masuk / kasir · peta skematis</div>
      <div className="violet-panel p-5 mt-5">
        <div className="row space-between mb-3">
          <h3>{selected}</h3>
          <Badge tone="inverse">{items.length} barang</Badge>
        </div>
        {items.slice(0, 20).map((p) => (
          <div
            key={p.id}
            className="row space-between border-b border-white/15 py-3"
          >
            <div>
              <strong className="small">{p.name}</strong>
              <small className="block text-white/70">
                Sisa {p.stock} {p.unit}
              </small>
            </div>
            {user.role !== "MECHANIC" && (
              <Button
                variant="ghost"
                onClick={() => open({ kind: "move", product: p })}
              >
                Pindahkan
              </Button>
            )}
          </div>
        ))}
        {!items.length && (
          <p className="small text-white/80">Belum ada barang di lokasi ini.</p>
        )}
        {items.length > 20 && (
          <p className="small mt-3">
            Dan {items.length - 20} barang lainnya. Cari lokasi ini di halaman
            stok untuk melihat semua.
          </p>
        )}
      </div>
    </div>
  );
}
function BoxesIcon() {
  return <Package size={23} />;
}
function WageForm({
  mechanicId,
  earned,
  minimum,
}: {
  mechanicId: string;
  earned: number;
  minimum: number;
}) {
  const { data } = useWorkshop();
  const [bonus, setBonus] = useState(0);
  const wage = dailyWage(earned, minimum, bonus);
  return (
    <ActionForm
      label="Konfirmasi bayar ongkos"
      action={() =>
        api(`mechanics/${mechanicId}/pay`, "POST", { date: data.today, bonus })
      }
    >
      <div className="stack">
        <div className="row space-between small">
          <span>Ongkos pekerjaan selesai</span>
          <strong>{money(earned)}</strong>
        </div>
        <div className="row space-between small">
          <span>Penyesuaian minimum harian</span>
          <strong>{money(Math.max(0, minimum - earned))}</strong>
        </div>
        <Field label="Tambahan / bonus (Rp)">
          <input
            type="number"
            required
            min="0"
            max="10000000"
            value={bonus}
            onChange={(e) => setBonus(Number(e.target.value))}
          />
        </Field>
        <div className="info-box">
          <Info size={17} />
          <p>
            Bayarkan setelah seluruh pekerjaan hari ini selesai. Pembayaran akan
            tercatat otomatis sebagai pengeluaran kas.
          </p>
        </div>
      </div>
      <div className="form-summary">
        <span>Total ongkos</span>
        <strong>{money(wage.total)}</strong>
      </div>
    </ActionForm>
  );
}
export function PaymentFields({
  total,
  method,
  setMethod,
  tendered,
  setTendered,
}: {
  total: number;
  method: string;
  setMethod: (v: string) => void;
  tendered: number;
  setTendered: (v: number) => void;
}) {
  return (
    <div className="stack">
      <div className="payment-options">
        {[
          { id: "CASH", label: "Tunai", icon: Banknote },
          { id: "TRANSFER", label: "Transfer", icon: CreditCard },
          { id: "QRIS", label: "QRIS", icon: QrCode },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            className={`payment-option ${method === m.id ? "active" : ""}`}
            onClick={() => setMethod(m.id)}
          >
            <m.icon size={21} />
            {m.label}
          </button>
        ))}
      </div>
      {method === "CASH" ? (
        <>
          <Field label="Uang diterima (Rp)">
            <input
              autoFocus
              type="number"
              min="0"
              max="1000000000"
              value={tendered}
              onChange={(e) => setTendered(Number(e.target.value))}
            />
          </Field>
          <div className="button-row">
            <Button type="button" onClick={() => setTendered(total)}>
              Uang pas
            </Button>
            {[50000, 100000, 200000]
              .filter((n) => n >= total)
              .map((n) => (
                <Button key={n} type="button" onClick={() => setTendered(n)}>
                  {money(n)}
                </Button>
              ))}
          </div>
          <div className="row space-between">
            <span className="small">
              {tendered < total ? "Kekurangan pembayaran" : "Kembalian"}
            </span>
            <strong
              className={tendered < total ? "error-text" : "amount-positive"}
            >
              {money(Math.abs(tendered - total))}
            </strong>
          </div>
        </>
      ) : (
        <div className="info-box">
          <Info size={18} />
          <p>
            Pastikan pembayaran {method === "QRIS" ? "QRIS" : "transfer"} sudah
            diterima sebelum melanjutkan. Aplikasi mencatat metode pembayaran;
            tidak memproses pembayaran digital.
          </p>
        </div>
      )}
    </div>
  );
}
function ExistingPayment({ sale }: { sale: Sale }) {
  const { close, refresh, open, notify } = useWorkshop();
  const [method, setMethod] = useState("CASH");
  const [tendered, setTendered] = useState(sale.total);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <>
      <div className="form-summary mb-6">
        <span>Total tagihan</span>
        <strong>{money(sale.total)}</strong>
      </div>
      <PaymentFields
        total={sale.total}
        method={method}
        setMethod={setMethod}
        tendered={tendered}
        setTendered={setTendered}
      />
      <FormError error={error} />
      <div className="modal-footer">
        <Button disabled={busy} onClick={close}>
          Periksa kembali
        </Button>
        <Button
          variant="primary"
          busy={busy}
          disabled={method === "CASH" && tendered < sale.total}
          onClick={async () => {
            setBusy(true);
            setError("");
            try {
              const paid = await api<Sale>(`sales/${sale.id}/pay`, "POST", {
                method,
                tendered,
              });
              await refresh();
              notify("Pembayaran selesai. Stok dan kas diperbarui.");
              open({ kind: "receipt", sale: paid });
            } catch (e) {
              setError((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          Selesaikan pembayaran
        </Button>
      </div>
    </>
  );
}
function Receipt({ sale }: { sale: Sale }) {
  return (
    <div className="receipt">
      <div className="align-right">
        <Badge tone={sale.status === "PAID" ? "success" : "warning"}>
          {sale.status === "PAID"
            ? "LUNAS"
            : sale.status === "VOID"
              ? "DIBATALKAN"
              : "DRAF"}
        </Badge>
      </div>
      <h2>YONK JAYA</h2>
      <p className="small">Bengkel Terus Jaya Motor · Bandung</p>
      <div className="divider" />
      <p>
        <strong>{sale.number}</strong>
        <br />
        {dateLabel(sale.paidAt ?? sale.createdAt)} ·{" "}
        {timeLabel(sale.paidAt ?? sale.createdAt)} WIB
        <br />
        Pelanggan: {sale.customer}
        {sale.plate ? ` · ${sale.plate}` : ""}
      </p>
      <table className="data-table mt-5">
        <thead>
          <tr>
            <th>Barang / jasa</th>
            <th className="numeric">Qty</th>
            <th className="numeric">Jumlah</th>
          </tr>
        </thead>
        <tbody>
          {sale.lines.map((l) => (
            <tr key={l.id}>
              <td>
                {l.name}
                <small className="block muted">{money(l.price)} / item</small>
              </td>
              <td className="numeric">{l.quantity}</td>
              <td className="numeric">{money(l.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="row space-between mt-4">
        <span>Subtotal</span>
        <span>{money(sale.subtotal)}</span>
      </div>
      <div className="row space-between mt-2">
        <span>Diskon</span>
        <span>− {money(sale.discount)}</span>
      </div>
      <div className="receipt-total">
        <span>Total</span>
        <span>{money(sale.total)}</span>
      </div>
      {sale.status === "PAID" && (
        <>
          <div className="row space-between mt-4">
            <span>
              {sale.method === "CASH" ? "Tunai diterima" : sale.method}
            </span>
            <span>{money(sale.tendered)}</span>
          </div>
          {sale.method === "CASH" && (
            <div className="row space-between mt-2">
              <span>Kembalian</span>
              <span>{money(sale.tendered - sale.total)}</span>
            </div>
          )}
        </>
      )}
      <div className="divider" />
      <p className="small">
        {sale.notes ||
          "Terima kasih telah mempercayakan kendaraan Anda kepada kami."}
      </p>
      <p className="small muted mt-3">
        Simpan nota ini sebagai bukti transaksi.
      </p>
    </div>
  );
}
function Assistant() {
  const [messages, setMessages] = useState<
    Array<{ role: string; text: string; mode?: string }>
  >([]);
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    log.current?.scrollTo({
      top: log.current.scrollHeight,
      behavior: "instant",
    });
  }, [messages, busy]);
  async function send(text: string) {
    if (!text.trim() || busy) return;
    setBusy(true);
    setError("");
    setPrompt("");
    setMessages((m) => [...m, { role: "user", text: text.trim() }]);
    try {
      const result = await api<{ answer: string; mode: string }>(
        "assistant",
        "POST",
        { prompt: text },
      );
      setMessages((m) => [
        ...m,
        { role: "assistant", text: result.answer, mode: result.mode },
      ]);
    } catch (e) {
      setError((e as Error).message);
      setPrompt(text);
    } finally {
      setBusy(false);
      input.current?.focus();
    }
  }
  return (
    <div className="assistant-panel">
      <div className="assistant-identity">
        <span className="assistant-avatar">
          <Sparkles size={22} />
        </span>
        <div>
          <strong>Teman kerja bengkel</strong>
          <small>Stok, lokasi & ringkasan operasional</small>
        </div>
      </div>
      <div
        ref={log}
        className="chat-log"
        role="log"
        aria-label="Percakapan dengan asisten bengkel"
        aria-live="polite"
        tabIndex={0}
      >
        {!messages.length && (
          <div className="chat-welcome">
            <h3>Ada yang ingin Anda cek?</h3>
            <p>
              Mulai dari barang yang menipis, lokasi sparepart, atau ringkasan
              kondisi bengkel hari ini.
            </p>
            <small>
              Jawaban otomatis memakai data yang dapat diakses akun Anda. Sumber
              jawaban ditandai pada setiap pesan.
            </small>
          </div>
        )}
        {messages.map((m, i) => (
          <div
            className={`chat-bubble ${m.role === "user" ? "user" : ""}`}
            key={i}
          >
            <strong className="chat-sender">
              {m.role === "user" ? "Anda" : "Asisten bengkel"}
            </strong>
            {m.mode && (
              <Badge tone="info">
                {m.mode === "ai"
                  ? "Respons layanan AI"
                  : m.mode === "fallback"
                    ? "Ringkasan aturan"
                    : "Di luar konteks"}
              </Badge>
            )}
            <p className={m.mode ? "mt-2" : ""}>{m.text}</p>
          </div>
        ))}
        {busy && (
          <p className="chat-pending" role="status">
            <span /> Sedang menyiapkan ringkasan…
          </p>
        )}
      </div>
      <div className="quick-prompts">
        {[
          "Barang apa yang perlu direstok?",
          "Bantu cek lokasi sparepart",
          "Ringkas kondisi bengkel",
        ].map((p) => (
          <button disabled={busy} key={p} onClick={() => send(p)}>
            {p}
          </button>
        ))}
      </div>
      <FormError
        error={
          error
            ? `${error} Pertanyaan tetap tersedia di kolom pesan untuk dicoba kembali.`
            : ""
        }
      />
      <form
        className="chat-composer"
        onSubmit={(e) => {
          e.preventDefault();
          send(prompt);
        }}
      >
        <input
          ref={input}
          aria-label="Pertanyaan untuk asisten"
          placeholder="Tanyakan tentang bengkel…"
          maxLength={1000}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
        <Button
          type="submit"
          variant="primary"
          busy={busy}
          disabled={busy || !prompt.trim()}
          aria-label="Kirim pertanyaan"
        >
          <Send size={18} />
        </Button>
      </form>
      <p className="chat-disclaimer">
        Asisten memberi informasi, tidak mengubah transaksi. Percakapan berlaku
        selama panel ini terbuka.
      </p>
    </div>
  );
}
