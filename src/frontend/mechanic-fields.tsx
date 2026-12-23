"use client";
import { useState } from "react";
import { Info } from "lucide-react";
import { cycleLabels, type PayCycle } from "@/lib/payroll";
import type { Mechanic } from "@/lib/types";
import { Button, Field } from "./ui";

export function MechanicFields({
  mechanic,
  initialName,
  onDelete,
}: {
  mechanic?: Mechanic;
  initialName?: string;
  onDelete?: () => void;
}) {
  const [cycle, setCycle] = useState<PayCycle>(mechanic?.payCycle ?? "DAILY");
  return (
    <>
      <div className="form-grid">
        <Field label="Nama montir">
          <input
            name="name"
            required
            maxLength={80}
            defaultValue={mechanic?.name ?? initialName}
          />
        </Field>
        <Field label="Keahlian utama">
          <input
            name="specialty"
            required
            maxLength={80}
            defaultValue={mechanic?.specialty}
          />
        </Field>
        <Field label="Nomor telepon (opsional)">
          <input
            name="phone"
            type="tel"
            maxLength={20}
            defaultValue={mechanic?.phone ?? ""}
          />
        </Field>
        <Field label="Siklus pembayaran">
          <select
            name="payCycle"
            value={cycle}
            onChange={(e) => setCycle(e.target.value as PayCycle)}
          >
            {Object.entries(cycleLabels).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        {[
          ["dailyMinimum", "Minimum harian", mechanic?.dailyMinimum ?? 35000],
          ["weeklyMinimum", "Minimum mingguan", mechanic?.weeklyMinimum ?? 0],
          ["monthlyMinimum", "Minimum bulanan", mechanic?.monthlyMinimum ?? 0],
        ].map(([name, label, value]) => (
          <Field key={String(name)} label={`${label} (Rp)`}>
            <input
              name={String(name)}
              type="number"
              min={0}
              max={1000000000}
              required
              defaultValue={value}
            />
          </Field>
        ))}
        {mechanic && (
          <>
            <Field label="Status profil">
              <select name="active" defaultValue={String(mechanic.active)}>
                <option value="true">Aktif</option>
                <option value="false">Nonaktif</option>
              </select>
            </Field>
            <Button type="button" onClick={onDelete}>
              Hapus profil montir
            </Button>
          </>
        )}
      </div>
      <div className="info-box mt-5">
        <Info size={18} />
        <p>
          Ongkos periode = nilai terbesar antara total ongkos nota lunas dan
          minimum {cycleLabels[cycle].toLowerCase()}, ditambah bonus. Mingguan
          mengikuti Senin-Minggu, bulanan mengikuti bulan kalender. Periode yang
          telah dibayar tidak dapat dibayar ulang.
        </p>
      </div>
    </>
  );
}
