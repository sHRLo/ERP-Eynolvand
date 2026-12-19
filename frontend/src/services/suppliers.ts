import { apiFetch } from "../lib/api";
import type {
  GetSuppliersParams,
  Supplier,
  SupplierCreatePayload,
  SuppliersResponse,
  SupplierUpdatePayload,
} from "../types/supplier";

export async function getSuppliers(
  params: GetSuppliersParams = {},
): Promise<SuppliersResponse> {
  const searchParams = new URLSearchParams();

  if (params.search?.trim()) {
    searchParams.set("search", params.search.trim());
  }
  if (params.active_only !== undefined) {
    searchParams.set("active_only", String(params.active_only));
  }
  if (params.skip !== undefined) {
    searchParams.set("skip", String(params.skip));
  }
  if (params.limit !== undefined) {
    searchParams.set("limit", String(params.limit));
  }

  const query = searchParams.toString();

  return apiFetch<SuppliersResponse>(
    query ? `/suppliers?${query}` : "/suppliers",
  );
}

export async function getSupplierDetail(
  supplierId: number,
): Promise<Supplier> {
  return apiFetch<Supplier>(`/suppliers/${supplierId}`);
}

export async function createSupplier(
  payload: SupplierCreatePayload,
): Promise<Supplier> {
  return apiFetch<Supplier>("/suppliers", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateSupplier(
  supplierId: number,
  payload: SupplierUpdatePayload,
): Promise<Supplier> {
  return apiFetch<Supplier>(`/suppliers/${supplierId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function activateSupplier(
  supplierId: number,
): Promise<Supplier> {
  return apiFetch<Supplier>(
    `/suppliers/${supplierId}/activate`,
    { method: "PATCH" },
  );
}

export async function deactivateSupplier(
  supplierId: number,
): Promise<Supplier> {
  return apiFetch<Supplier>(
    `/suppliers/${supplierId}/deactivate`,
    { method: "PATCH" },
  );
}