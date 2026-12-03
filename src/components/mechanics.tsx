"use client";
import { useState } from "react";
import {
  Wrench,
  UsersRound,
  Wallet,
  CheckCircle2,
  Search,
  ArrowLeft,
  Banknote,
} from "lucide-react";
import { useWorkshop } from "./workshop";
import { Kpi, Badge, Button, Empty } from "./ui";
import { money, initials, dateLabel } from "@/lib/format";
import { dailyWage } from "@/lib/business";
export function Mechanics() {
  const { data, user, open } = useWorkshop();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState("");
  const [mobile, setMobile] = useState(false);
  const paid = (id: string) =>
    data.mechanics
      .find((m) => m.id === id)
      ?.wages.find((w) => w.date === data.today);
  const mechanics = data.mechanics.filter(
    (m) =>
      m.name.toLowerCase().includes(query.toLowerCase()) &&
      (status === "all" || (status === "paid" ? !!paid(m.id) : !paid(m.id))),
  );
  const mechanic = mechanics.find((m) => m.id === selected) ?? mechanics[0];
  const totalPaid = data.mechanics.reduce(
    (n, m) => n + (paid(m.id)?.total ?? 0),
    0,
  );
  const earned = mechanic?.lines.reduce((n, l) => n + l.wage, 0) ?? 0;
  const wage = mechanic ? dailyWage(earned, mechanic.dailyMinimum, 0) : null;
  return (
    <>
      <div
        className="kpi-grid"
        tabIndex={0}
        aria-label="Ringkasan indikator, geser untuk melihat semua"
      >
        <Kpi
          label={user.role === "MECHANIC" ? "Profil montir Anda" : "Tim montir"}
          value={data.mechanics.length}
          caption="Montir aktif terdaftar"
          icon={<UsersRound size={16} />}
        >
          <img
            className="kpi-art"
            src="/hero-dashboard.png"
            alt=""
            width={500}
            height={500}
          />
        </Kpi>
        <Kpi
          label="Pekerjaan pada nota lunas"
          value={data.mechanics.reduce((n, m) => n + m.lines.length, 0)}
          caption={`Hari ini · ${dateLabel(data.today)}`}
          icon={<Wrench size={16} />}
        />
        <Kpi
          label="Ongkos sudah dibayar"
          value={money(totalPaid)}
          caption="Pembayaran hari ini"
          icon={<Wallet size={16} />}
        />
        <Kpi
          label="Montir sudah dibayar"
          value={`${data.mechanics.filter((m) => paid(m.id)).length} / ${data.mechanics.length}`}
          caption="Perhitungan minimum Rp35.000/hari"
          icon={<CheckCircle2 size={16} />}
        />
      </div>
      <div className="filter-bar">
        <div className="filter-label">Daftar montir</div>
        <div className="filter-control">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Status ongkos"
          >
            <option value="all">Semua status</option>
            <option value="unpaid">Belum dibayar</option>
            <option value="paid">Sudah dibayar</option>
          </select>
        </div>
        <div className="filter-control">
          <input
            type="date"
            value={data.today}
            readOnly
            aria-label="Tanggal ongkos hari ini"
          />
        </div>
        <div className="search-box">
          <Search size={16} />
          <input
            aria-label="Cari montir"
            placeholder="Cari nama montir"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>
      <section className="ink-panel workspace-panel">
        <div className="panel-topline">
          <h2>Tim bengkel · {mechanics.length} montir</h2>
          <span className="small text-white/60">Rekap ongkos hari ini</span>
        </div>
        {mechanic && wage ? (
          <div className={`master-detail ${mobile ? "has-selection" : ""}`}>
            <div className="master-list">
              {mechanics.map((m) => (
                <button
                  className={`master-row ${mechanic.id === m.id ? "active" : ""}`}
                  key={m.id}
                  onClick={() => {
                    setSelected(m.id);
                    setMobile(true);
                  }}
                >
                  <span className="avatar">{initials(m.name)}</span>
                  <div className="grow">
                    <strong>{m.name}</strong>
                    <small>
                      {m.lines.length} pekerjaan · {m.specialty}
                    </small>
                  </div>
                  <Badge tone={paid(m.id) ? "success" : "warning"}>
                    {paid(m.id) ? "Dibayar" : "Belum"}
                  </Badge>
                </button>
              ))}
            </div>
            <article className="violet-panel detail-panel">
              <button
                className="mobile-detail-back"
                onClick={() => setMobile(false)}
              >
                <ArrowLeft size={14} />
                Kembali ke daftar montir
              </button>
              <div className="mechanic-profile">
                <span className="avatar large">{initials(mechanic.name)}</span>
                <div>
                  <span className="eyebrow">PROFIL MONTIR</span>
                  <h2>{mechanic.name}</h2>
                  <p>{mechanic.specialty}</p>
                </div>
              </div>
              <div className="detail-cards">
                <div className="detail-card">
                  <strong>{mechanic.lines.length}</strong>
                  <small>Pekerjaan dibayar hari ini</small>
                </div>
                <div className="detail-card">
                  <strong>{money(earned)}</strong>
                  <small>Total ongkos pekerjaan</small>
                </div>
                <div className="detail-card">
                  <strong>
                    {money(Math.max(0, mechanic.dailyMinimum - earned))}
                  </strong>
                  <small>Penyesuaian minimum</small>
                </div>
              </div>
              <h3 className="text-xs">Rincian pekerjaan</h3>
              <div
                className="table-wrapper"
                tabIndex={0}
                aria-label="Tabel dapat digeser horizontal"
              >
                <table className="detail-table">
                  <thead>
                    <tr>
                      <th>Pekerjaan / pelanggan</th>
                      <th>Tingkat</th>
                      <th>Ongkos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mechanic.lines.map((l) => (
                      <tr key={l.id}>
                        <td>
                          {l.name}
                          <small className="block text-white/60">
                            {l.sale.customer} · {l.sale.number.slice(-8)}
                          </small>
                        </td>
                        <td>{l.difficulty}</td>
                        <td>{money(l.wage)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!mechanic.lines.length && (
                  <p className="small text-white/70 py-5">
                    Belum ada pekerjaan pada nota lunas hari ini. Minimum harian
                    berlaku.
                  </p>
                )}
              </div>
              <div className="detail-bottom">
                <div className="detail-total">
                  <small>
                    {paid(mechanic.id)
                      ? "Total dibayarkan"
                      : "Total ongkos sebelum tambahan"}
                  </small>
                  <strong>
                    {money(paid(mechanic.id)?.total ?? wage.total)}
                  </strong>
                </div>
                {paid(mechanic.id) ? (
                  <Badge tone="success">Sudah dibayar</Badge>
                ) : user.role === "OWNER" ? (
                  <Button
                    variant="light"
                    onClick={() => open({ kind: "wage", mechanic })}
                  >
                    <Banknote size={17} />
                    Bayar ongkos
                  </Button>
                ) : (
                  <p className="small text-white/70">
                    Pembayaran dilakukan oleh pemilik.
                  </p>
                )}
              </div>
            </article>
          </div>
        ) : (
          <Empty
            title={
              user.role === "MECHANIC" && !data.mechanics.length
                ? "Profil montir belum dihubungkan"
                : "Tidak ada montir pada filter ini"
            }
            text={
              user.role === "MECHANIC" && !data.mechanics.length
                ? "Minta pemilik menghubungkan akun Anda ke profil montir melalui Pengaturan."
                : "Ubah pencarian atau status pembayaran untuk melihat data lain."
            }
          />
        )}
      </section>
      <section className="glass table-card">
        <div className="panel-topline">
          <h2>Riwayat pembayaran ongkos</h2>
          <span className="muted small">
            Maksimal 60 pembayaran terbaru per montir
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
                <th>Tanggal pekerjaan</th>
                <th>Montir</th>
                <th className="numeric">Ongkos kerja</th>
                <th className="numeric">Tambahan</th>
                <th className="numeric">Total dibayar</th>
              </tr>
            </thead>
            <tbody>
              {data.mechanics
                .flatMap((m) => m.wages.map((w) => ({ ...w, name: m.name })))
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 30)
                .map((w) => (
                  <tr key={w.id}>
                    <td>{dateLabel(w.date)}</td>
                    <td>{w.name}</td>
                    <td className="numeric">{money(w.earned)}</td>
                    <td className="numeric">{money(w.bonus)}</td>
                    <td className="numeric">{money(w.total)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
          {!data.mechanics.some((m) => m.wages.length) && (
            <Empty
              title="Belum ada pembayaran ongkos"
              text="Pembayaran yang dikonfirmasi pemilik akan tampil di sini."
            />
          )}
        </div>
      </section>
    </>
  );
}
