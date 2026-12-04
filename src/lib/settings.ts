import { db } from "./db";
import { transaction } from "./services";

import {
  settingsDefaults,
  settingsSchema,
  type SettingsData,
} from "./settings-contract";

export async function getSettings(): Promise<SettingsData> {
  const stored = await db.workshopSettings.findUnique({
    where: { id: "workshop" },
  });
  return stored
    ? settingsSchema.parse(
        Object.fromEntries(
          Object.keys(settingsDefaults).map((k) => [
            k,
            stored[k as keyof typeof stored],
          ]),
        ),
      )
    : settingsDefaults;
}

export async function saveSettings(input: unknown, userId: string) {
  const data = settingsSchema.parse(input);
  return transaction(async (tx) => {
    const result = await tx.workshopSettings.upsert({
      where: { id: "workshop" },
      create: { id: "workshop", ...data },
      update: data,
    });
    await tx.auditLog.create({
      data: {
        userId,
        action: "UPDATE_SETTINGS",
        entity: "workshop",
        detail: "Identitas, konten, dan konfigurasi bengkel diperbarui",
      },
    });
    return result;
  });
}
