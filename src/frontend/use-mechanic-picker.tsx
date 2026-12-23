"use client";
import { useRef, useState } from "react";
import { api } from "@/lib/client";
import type { Mechanic } from "@/lib/types";
import { MechanicFields } from "./mechanic-fields";
import { Button, Field, FormError } from "./ui";
import { useWorkshop } from "./workshop";

type Profile = Pick<Mechanic, "id" | "name" | "active" | "specialty">;

export function useMechanicPicker(
  available: Mechanic[],
  initialId?: string | null,
  accountName?: string,
) {
  const { data, refreshAfterSave } = useWorkshop();
  const [selected, setSelected] = useState(initialId ?? "");
  const [created, setCreated] = useState<Profile>();
  const [draftName, setDraftName] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const select = useRef<HTMLSelectElement>(null);

  // POST returns the profile before the next workshop snapshot arrives.
  // Once it arrives, respect the same account and activity filters as Settings.
  const choices =
    created && !data.mechanics.some((m) => m.id === created.id)
      ? [...available, created]
      : available;
  const current = choices.find((m) => m.id === selected);
  const id = current?.id ?? "";
  const empty = !choices.some((m) => m.active);

  function back() {
    setDraftName(null);
    setError("");
    requestAnimationFrame(() => select.current?.focus());
  }

  function field(label: string, disabled: boolean) {
    return (
      <Field
        label={label}
        hint={
          empty
            ? "Tidak ada profil aktif yang bebas. Pilih “Buat profil montir” untuk menambahkannya."
            : created?.id === id
              ? "Profil tersimpan dan sudah dipilih. Simpan akun untuk menghubungkannya."
              : "Akun ini akan melihat pekerjaan dan ongkos profil yang dipilih."
        }
      >
        <select
          ref={select}
          name="mechanicId"
          value={id}
          disabled={disabled}
          required
          onChange={(event) => {
            const input = event.currentTarget;
            if (input.value === ":new") {
              const name = input.form?.elements.namedItem("name");
              setDraftName(
                accountName ??
                  (name instanceof HTMLInputElement ? name.value.trim() : ""),
              );
            } else {
              setSelected(input.value);
            }
          }}
        >
          <option value="" disabled>
            Pilih profil montir
          </option>
          {choices.map((m) => (
            <option key={m.id} value={m.id} disabled={!m.active}>
              {m.name} · {m.specialty}
              {!m.active ? " (nonaktif)" : ""}
            </option>
          ))}
          <option value=":new">Buat profil montir</option>
        </select>
      </Field>
    );
  }

  // A sibling form keeps unfinished account fields intact and never submits
  // the account when the owner saves just a work profile.
  const editor = draftName !== null && (
    <form
      key="create-profile"
      ref={(form) => {
        if (form && !form.contains(document.activeElement))
          form
            .querySelector<HTMLInputElement>(
              draftName ? '[name="specialty"]' : '[name="name"]',
            )
            ?.focus();
      }}
      className="stack"
      onSubmit={async (event) => {
        event.preventDefault();
        if (saving) return;
        const fields = Object.fromEntries(new FormData(event.currentTarget));
        setSaving(true);
        setError("");
        try {
          const profile = await api<Profile>("mechanics", "POST", fields);
          setCreated(profile);
          setSelected(profile.id);
          back();
          void refreshAfterSave();
        } catch (failure) {
          setError((failure as Error).message);
        } finally {
          setSaving(false);
        }
      }}
    >
      <MechanicFields initialName={draftName} />
      <FormError error={error} />
      <div className="modal-footer">
        <Button type="button" disabled={saving} onClick={back}>
          Batal
        </Button>
        <Button type="submit" variant="primary" busy={saving}>
          Simpan dan pilih
        </Button>
      </div>
    </form>
  );

  return {
    id,
    ready: !!current?.active,
    field,
    editor,
    back: () => {
      if (!saving) back();
    },
  };
}
