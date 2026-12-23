"use client";
import { useState } from "react";
import { api } from "@/lib/client";
import type { Mechanic, User } from "@/lib/types";
import { Button, Field, FormError, Modal } from "./ui";
import { useMechanicPicker } from "./use-mechanic-picker";

export type TeamDialog =
  | { kind: "create"; mechanic?: Mechanic }
  | { kind: "edit" | "delete"; account: User };

export function TeamAccessDialog({
  account,
  available,
  close,
  select,
  saved,
}: {
  account: User;
  available: Mechanic[];
  close: () => void;
  select: (dialog: TeamDialog) => void;
  saved: () => void;
}) {
  const [role, setRole] = useState(account.role);
  const profile = useMechanicPicker(
    available,
    account.mechanicId,
    account.name,
  );
  const mechanicId = role === "MECHANIC" ? profile.id : "";
  const [confirmDisable, setConfirmDisable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const active = account.status === "ACTIVE";
  const changed =
    role !== account.role || mechanicId !== (account.mechanicId ?? "");
  const action = active
    ? "Simpan akses akun"
    : account.status === "PENDING"
      ? "Setujui akun"
      : "Aktifkan kembali";

  async function save(disable: boolean) {
    if (
      busy ||
      profile.editor ||
      (!disable && role === "MECHANIC" && !profile.ready)
    )
      return;
    setBusy(true);
    setError("");
    try {
      await api(`users/${account.id}`, "PATCH", {
        role: disable ? account.role : role,
        mechanicId: disable
          ? account.mechanicId
          : role === "MECHANIC"
            ? mechanicId
            : null,
        status: disable ? "DISABLED" : "ACTIVE",
      });
      saved();
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      title={
        profile.editor
          ? "Buat profil montir"
          : confirmDisable
            ? "Nonaktifkan akun"
            : "Kelola akun tim"
      }
      description={
        profile.editor
          ? "Profil disimpan terpisah. Akses akun belum berubah."
          : account.name + " · " + account.email
      }
      onClose={() => {
        if (profile.editor) profile.back();
        else if (!busy) close();
      }}
    >
      {profile.editor ||
        (confirmDisable ? (
          <div className="stack">
            <p>
              Akses ke aplikasi dan semua sesi masuk anggota ini akan berakhir.
              Riwayat pekerjaannya tetap tersimpan.
            </p>
            <FormError error={error} />
            <div className="modal-footer">
              <Button
                disabled={busy}
                onClick={() => {
                  setError("");
                  setConfirmDisable(false);
                }}
              >
                Pertahankan akses
              </Button>
              <Button variant="danger" busy={busy} onClick={() => save(true)}>
                Ya, nonaktifkan
              </Button>
            </div>
          </div>
        ) : (
          <form
            className="stack"
            onSubmit={(event) => {
              event.preventDefault();
              void save(false);
            }}
          >
            <Field
              label={`Peran ${account.name}`}
              hint="Setelah akses berubah, pengguna perlu masuk kembali."
            >
              <select
                value={role}
                disabled={busy}
                onChange={(e) => {
                  const next = e.target.value as "CASHIER" | "MECHANIC";
                  setRole(next);
                }}
              >
                <option value="CASHIER">Kasir</option>
                <option value="MECHANIC">Montir</option>
              </select>
            </Field>
            {role === "MECHANIC" &&
              profile.field(`Profil montir untuk ${account.name}`, busy)}
            <div className="team-account-actions">
              <Button
                type="button"
                disabled={busy}
                onClick={() => select({ kind: "edit", account })}
              >
                Ubah identitas
              </Button>
              {active && (
                <Button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setError("");
                    setConfirmDisable(true);
                  }}
                >
                  Nonaktifkan akun
                </Button>
              )}
              <Button
                type="button"
                disabled={busy}
                onClick={() => select({ kind: "delete", account })}
              >
                Hapus akun
              </Button>
            </div>
            <FormError error={error} />
            <div className="modal-footer">
              <Button type="button" disabled={busy} onClick={close}>
                Batal
              </Button>
              <Button
                type="submit"
                busy={busy}
                variant="primary"
                disabled={
                  (active && !changed) ||
                  (role === "MECHANIC" && !profile.ready)
                }
              >
                {action}
              </Button>
            </div>
          </form>
        ))}
    </Modal>
  );
}

export function TeamAccountDialog({
  dialog,
  available,
  close,
  saved,
}: {
  dialog: TeamDialog;
  available: Mechanic[];
  close: () => void;
  saved: () => void;
}) {
  const account = dialog.kind === "create" ? undefined : dialog.account;
  const mechanic = dialog.kind === "create" ? dialog.mechanic : undefined;
  const profile = useMechanicPicker(available, mechanic?.id);
  const [role, setRole] = useState(mechanic ? "MECHANIC" : "CASHIER");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const deleting = dialog.kind === "delete";
  return (
    <Modal
      title={
        profile.editor
          ? "Buat profil montir"
          : deleting
            ? "Hapus akun tim"
            : account
              ? "Ubah identitas akun"
              : "Tambah akun tim"
      }
      description={
        profile.editor
          ? "Profil disimpan terpisah. Akun belum dibuat."
          : undefined
      }
      onClose={() => {
        if (profile.editor) profile.back();
        else if (!busy) close();
      }}
    >
      {profile.editor}
      <form
        className={profile.editor ? "hidden" : "stack"}
        hidden={!!profile.editor}
        onSubmit={async (event) => {
          event.preventDefault();
          if (busy || profile.editor || (role === "MECHANIC" && !profile.ready))
            return;
          const fields = Object.fromEntries(new FormData(event.currentTarget));
          setBusy(true);
          setError("");
          try {
            if (dialog.kind === "create")
              await api("users", "POST", { ...fields, role });
            else if (deleting)
              await api("users/" + dialog.account.id, "DELETE");
            else
              await api("users/" + dialog.account.id, "PATCH", {
                ...fields,
                role: dialog.account.role,
                status: dialog.account.status,
                mechanicId: dialog.account.mechanicId,
              });
            saved();
          } catch (failure) {
            setError((failure as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        {deleting ? (
          <p>
            Akun {account?.name} akan dihapus dan aksesnya berakhir. Akun dengan
            riwayat transaksi dapat dinonaktifkan melalui daftar tim.
          </p>
        ) : (
          <>
            <Field label="Nama anggota">
              <input
                name="name"
                autoComplete="off"
                minLength={2}
                maxLength={80}
                required
                defaultValue={account?.name ?? mechanic?.name}
              />
            </Field>
            <Field label="Email anggota">
              <input
                name="email"
                type="email"
                required
                maxLength={254}
                autoComplete="off"
                defaultValue={account?.email}
              />
            </Field>
            {!account && (
              <>
                <Field label="Peran akun baru">
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="CASHIER">Kasir</option>
                    <option value="MECHANIC">Montir</option>
                  </select>
                </Field>
                {role === "MECHANIC" &&
                  profile.field("Profil kerja montir", busy)}
                <Field
                  label="Kata sandi awal"
                  hint="Gunakan frasa sandi unik minimal 15 karakter. Anggota dapat menggantinya setelah masuk."
                >
                  <input
                    type="password"
                    name="password"
                    autoComplete="new-password"
                    required
                    minLength={15}
                    maxLength={128}
                  />
                </Field>
              </>
            )}
          </>
        )}
        <FormError error={error} />
        <div className="modal-footer">
          <Button type="button" disabled={busy} onClick={close}>
            Batal
          </Button>
          <Button
            type="submit"
            busy={busy}
            disabled={role === "MECHANIC" && !profile.ready}
            variant={deleting ? "danger" : "primary"}
          >
            {deleting
              ? "Ya, hapus akun"
              : account
                ? "Simpan identitas"
                : "Buat akun aktif"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
