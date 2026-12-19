import { apiFetch } from "../lib/api";
import type { Customer360 } from "../types/customer360";

export async function getCustomer360(
  customerId: number,
): Promise<Customer360> {
  return apiFetch<Customer360>(
    `/customers/${customerId}/360`,
  );
}
