"use client";
import { useState } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ChartNoAxesCombined,
  Search,
  LockKeyhole,
  BookOpen,
  ArrowLeft,
  ArrowUpRight,
} from "lucide-react";
import { useWorkshop } from "./workshop";
import { Kpi, Button, Badge, Empty, Modal, Field } from "./ui";
import { money, dateLabel } from "@/lib/format";
export function Finance() {
  const { data, user, open } = useWorkshop();
  const [view, setView] = useState("summary");
  const [from, setFrom] = useState(data.today.slice(0, 7) + "-01");
  const [to, setTo] = useState(data.today);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [selected, setSelected] = useState("");
  const [mobile, setMobile] = useState(false);
  const [period, setPeriod] = useState("daily");
  const [dates, setDates] = useState(false);
  const [page, setPage] = useState(1);
  const filtered = data.cash.filter(
    (e) =>
      e.date >= from &&
      e.date <= to &&
      (kind === "all" || e.kind === kind) &&
      `${e.description} ${e.category}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const income = filtered
    .filter((e) => e.kind === "INCOME")
    .reduce((n, e) => n + e.amount, 0);
  const expense = filtered
    .filter((e) => e.kind === "EXPENSE")
    .reduce((n, e) => n + e.amount, 0);
  const groups = Object.entries(
    filtered.reduce<
      Record<string, { income: number; expense: number; count: number }>
    >((acc, e) => {
      const date =
        period === "daily"
          ? e.date
          : period === "monthly"
            ? e.date.slice(0, 7)
            : e.date.slice(0, 4);
      acc[date] ??= { income: 0, expense: 0, count: 0 };
      acc[date][e.kind === "INCOME" ? "income" : "expense"] += e.amount;
      acc[date].count++;
      return acc;
    }, {}),
  ).sort(([a], [b]) => b.localeCompare(a));
  const group = groups.find(([d]) => d === selected) ?? groups[0];
  const rows = group ? filtered.filter((e) => e.date.startsWith(group[0])) : [];
  const closed = data.closes.some((c) => c.date === data.today);
  const totalPages = Math.max(1, Math.ceil(filtered.length / 12));
  const currentPage = Math.min(page, totalPages);
  return (
    <>
      <div
        className="kpi-grid"
        tabIndex={0}
        aria-label="Ringkasan indikator, geser untuk melihat semua"
      >
        <Kpi
          label="Total pemasukan"
          value={money(income)}
          caption="Sesuai periode & filter aktif"
          icon={<TrendingUp size={16} />}
        />
        <Kpi
          label="Total pengeluaran"
          value={money(expense)}
          caption="Termasuk pembelian stok & ongkos"
          icon={<TrendingDown size={16} />}
        />
        <Kpi
          label="Arus kas bersih"
          value={money(income - expense)}
          caption="Pemasukan dikurangi pengeluaran"
          icon={<ChartNoAxesCombined size={16} />}
        />
        <Kpi
          label="Transaksi tercatat"
          value={filtered.length}
          caption={
            closed ? "Kas hari ini telah ditutup" : "Kas hari ini masih terbuka"
          }
          icon={<Wallet size={16} />}
        >
          {user.role === "OWNER" && (
            <Button
              className="mt-5"
              disabled={closed}
              onClick={() => open({ kind: "close-cash" })}
            >
              <LockKeyhole size={14} />
              {closed ? "Kas sudah ditutup" : "Tutup kas hari ini"}
            </Button>
          )}
        </Kpi>
      </div>
      <div className="filter-bar">
        <div className="filter-label">Periode laporan</div>
        <div className="filter-control">
          <input
            type="date"
            aria-label="Awal periode keuangan"
            value={from}
            max={to}
            onChange={(e) => {
              setFrom(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="filter-control">
          <input
            type="date"
            aria-label="Akhir periode keuangan"
            value={to}
            min={from}
            onChange={(e) => {
              setTo(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="search-box">
          <Search size={16} />
          <input
            aria-label="Cari transaksi kas"
            placeholder="Cari keterangan atau kategori"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <Button onClick={() => setDates(true)}>Pilih rentang</Button>
      </div>
      <div className="row space-between mb-5 flex-wrap">
        <div className="tabs">
          <button
            className={view === "summary" ? "active" : ""}
            onClick={() => setView("summary")}
          >
            <ChartNoAxesCombined size={14} />
            Rekap keuangan
          </button>
          <button
            className={view === "ledger" ? "active" : ""}
            onClick={() => setView("ledger")}
          >
            <BookOpen size={14} />
            Buku kas
          </button>
        </div>
        <select
          aria-label="Jenis arus kas"
          className="max-w-48 text-xs"
          value={kind}
          onChange={(e) => {
            setKind(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">Semua transaksi</option>
          <option value="INCOME">Pemasukan</option>
          <option value="EXPENSE">Pengeluaran</option>
        </select>
      </div>
      {view === "summary" ? (
        <section className="ink-panel workspace-panel">
          <div className="panel-topline">
            <h2>Rekap pemasukan & pengeluaran</h2>
            <div className="tabs">
              {[
                ["daily", "Harian"],
                ["monthly", "Bulanan"],
                ["yearly", "Tahunan"],
              ].map(([id, label]) => (
                <button
                  className={period === id ? "active" : ""}
                  key={id}
                  onClick={() => setPeriod(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {group ? (
            <div className={`master-detail ${mobile ? "has-selection" : ""}`}>
              <div className="master-list">
                {groups.map(([date, g]) => (
                  <button
                    className={`master-row ${group[0] === date ? "active" : ""}`}
                    key={date}
                    onClick={() => {
                      setSelected(date);
                      setMobile(true);
                    }}
                  >
                    <span className="product-icon">
                      <Wallet size={18} />
                    </span>
                    <div className="grow">
                      <strong>
                        {period === "daily" ? dateLabel(date) : date}
                      </strong>
                      <small>{g.count} transaksi tercatat</small>
                    </div>
                    <span className="amount">
                      {money(g.income - g.expense)}
                    </span>
                  </button>
                ))}
              </div>
              <article className="violet-panel detail-panel">
                <button
                  className="mobile-detail-back"
                  onClick={() => setMobile(false)}
                >
                  <ArrowLeft size={14} />
                  Kembali ke periode
                </button>
                <div className="detail-top">
                  <div>
                    <span className="eyebrow">RINGKASAN PERIODE</span>
                    <h2>
                      {period === "daily" ? dateLabel(group[0]) : group[0]}
                    </h2>
                  </div>
                  <Badge tone="inverse">{group[1].count} transaksi</Badge>
                </div>
                <div className="detail-cards">
                  <div className="detail-card">
                    <ArrowUpRight className="arrow" size={14} />
                    <strong>{money(group[1].income)}</strong>
                    <small>Pemasukan</small>
                  </div>
                  <div className="detail-card">
                    <strong>{money(group[1].expense)}</strong>
                    <small>Pengeluaran</small>
                  </div>
                  <div className="detail-card">
                    <strong>{money(group[1].income - group[1].expense)}</strong>
                    <small>Arus kas bersih</small>
                  </div>
                </div>
                <div
                  className="table-wrapper"
                  tabIndex={0}
                  aria-label="Tabel dapat digeser horizontal"
                >
                  <table className="detail-table">
                    <thead>
                      <tr>
                        <th>Keterangan</th>
                        <th>Jenis</th>
                        <th>Nominal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.slice(0, 6).map((e) => (
                        <tr key={e.id}>
                          <td>{e.description}</td>
                          <td>{e.kind === "INCOME" ? "Masuk" : "Keluar"}</td>
                          <td>{money(e.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="detail-bottom">
                  <p className="small text-white/80">
                    Arus kas bukan laba.
                    <br />
                    Lihat profit kotor di Analisis.
                  </p>
                  <Button variant="light" onClick={() => setView("ledger")}>
                    <BookOpen size={15} />
                    Buka buku kas
                  </Button>
                </div>
              </article>
            </div>
          ) : (
            <Empty
              title="Buku kas masih kosong"
              text="Belum ada transaksi sesuai periode ini. Ubah tanggal atau catat transaksi baru."
              action={
                <Button
                  variant="primary"
                  onClick={() => open({ kind: "cash" })}
                >
                  Catat transaksi
                </Button>
              }
            />
          )}
        </section>
      ) : (
        <section className="glass table-card">
          <div className="panel-topline">
            <h2>Buku kas</h2>
            <span className="small muted">
              {dateLabel(from)} – {dateLabel(to)}
            </span>
          </div>
          <div
            className="table-wrapper"
            tabIndex={0}
            aria-label="Tabel dapat digeser horizontal"
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Keterangan</th>
                  <th>Kategori</th>
                  <th>Metode</th>
                  <th className="numeric">Pemasukan</th>
                  <th className="numeric">Pengeluaran</th>
                </tr>
              </thead>
              <tbody>
                {filtered
                  .slice((currentPage - 1) * 12, currentPage * 12)
                  .map((e) => (
                    <tr key={e.id}>
                      <td className="whitespace-nowrap">{dateLabel(e.date)}</td>
                      <td>{e.description}</td>
                      <td>{e.category}</td>
                      <td>{e.method === "CASH" ? "Tunai" : e.method}</td>
                      <td className="numeric amount-positive">
                        {e.kind === "INCOME" ? money(e.amount) : "—"}
                      </td>
                      <td className="numeric amount-negative">
                        {e.kind === "EXPENSE" ? money(e.amount) : "—"}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
            {!filtered.length && (
              <Empty
                title="Belum ada transaksi"
                text="Ubah filter atau tanggal untuk melihat transaksi lain."
              />
            )}
          </div>
          <div className="pagination">
            <span>
              Halaman {currentPage} dari {totalPages} · {filtered.length}{" "}
              transaksi
            </span>
            <div className="button-row">
              <Button
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
              >
                Sebelumnya
              </Button>
              <Button
                disabled={currentPage >= totalPages}
                onClick={() => setPage(currentPage + 1)}
              >
                Berikutnya
              </Button>
            </div>
          </div>
        </section>
      )}
      {data.closes.length > 0 && (
        <details className="data-note glass p-4">
          <summary>Riwayat penutupan kas</summary>
          <div
            className="table-wrapper"
            tabIndex={0}
            aria-label="Tabel dapat digeser horizontal"
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Tercatat</th>
                  <th>Fisik</th>
                  <th>Selisih</th>
                </tr>
              </thead>
              <tbody>
                {data.closes.map((c) => (
                  <tr key={c.id}>
                    <td>{dateLabel(c.date)}</td>
                    <td>{money(c.expected)}</td>
                    <td>{money(c.counted)}</td>
                    <td>{money(c.difference)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
      {dates && (
        <Modal title="Pilih rentang tanggal" onClose={() => setDates(false)}>
          <div className="button-row mb-5">
            <Button
              onClick={() => {
                setFrom(data.today);
                setTo(data.today);
              }}
            >
              Hari ini
            </Button>
            <Button
              onClick={() => {
                setFrom(data.today.slice(0, 7) + "-01");
                setTo(data.today);
              }}
            >
              Bulan ini
            </Button>
            <Button
              onClick={() => {
                setFrom(data.today.slice(0, 4) + "-01-01");
                setTo(data.today);
              }}
            >
              Tahun ini
            </Button>
          </div>
          <div className="form-grid">
            <Field label="Dari tanggal">
              <input
                type="date"
                max={to}
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </Field>
            <Field label="Sampai tanggal">
              <input
                type="date"
                min={from}
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </Field>
          </div>
          <div className="modal-footer">
            <Button
              variant="primary"
              disabled={from > to || !from || !to}
              onClick={() => setDates(false)}
            >
              Terapkan tanggal
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
