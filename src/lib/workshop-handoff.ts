import type { Workload } from "./service-work";
import type { Sale } from "./types";

export function matchesWorkload(load: Workload, filter: string) {
  switch (filter) {
    case "available":
      return load.waiting + load.working + load.finishing === 0;
    case "waiting":
    case "working":
    case "finishing":
      return load[filter] > 0;
    default:
      return true;
  }
}

// Match only a complete registration from the recent, authorized snapshot.
// Empty registrations must never link unrelated customers.
function plateKey(plate: string) {
  return plate.toUpperCase().replace(/[\s.-]+/g, "");
}

export function recentUnpaidInvoice<T extends Pick<Sale, "status" | "plate">>(
  sales: readonly T[],
  plate: string,
) {
  const key = plateKey(plate);
  if (!key) return undefined;
  return sales.find(
    (sale) =>
      (sale.status === "DRAFT" || sale.status === "COMPLETED") &&
      plateKey(sale.plate) === key,
  );
}

// A close compares two cumulative balances. Summing discrepancies across
// days could count the same missing cash more than once.
export function reviewCloses<T extends { difference: number }>(
  closes: readonly T[],
  filter: string,
) {
  if (filter === "short") return closes.filter((c) => c.difference < 0);
  if (filter === "over") return closes.filter((c) => c.difference > 0);
  if (filter === "unbalanced") return closes.filter((c) => c.difference !== 0);
  return closes;
}
