import { apiFetch } from "../lib/api";
import type {
  Purchase,
  PurchaseCreatePayload,
  PurchaseListFilters,
  PurchaseListResponse,
  PurchasePayment,
  PurchasePaymentCreatePayload,
  PurchaseUpdatePayload,
} from "../types/purchase";

export async function getPurchases(
  params: PurchaseListFilters = {},
): Promise<PurchaseListResponse> {
  const searchParams = new URLSearchParams();

  if (params.search?.trim()) {
    searchParams.set("search", params.search.trim());
  }
  if (params.supplier_id !== undefined) {
    searchParams.set("supplier_id", String(params.supplier_id));
  }
  if (params.status) {
    searchParams.set("status", params.status);
  }
  if (params.payment_status) {
    searchParams.set("payment_status", params.payment_status);
  }
  if (params.skip !== undefined) {
    searchParams.set("skip", String(params.skip));
  }
  if (params.limit !== undefined) {
    searchParams.set("limit", String(params.limit));
  }

  const query = searchParams.toString();

  return apiFetch<PurchaseListResponse>(
    query ? `/purchases?${query}` : "/purchases",
  );
}

export async function getPurchaseDetail(
  purchaseId: number,
): Promise<Purchase> {
  return apiFetch<Purchase>(`/purchases/${purchaseId}`);
}

export async function createPurchase(
  payload: PurchaseCreatePayload,
): Promise<Purchase> {
  return apiFetch<Purchase>("/purchases", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updatePurchase(
  purchaseId: number,
  payload: PurchaseUpdatePayload,
): Promise<Purchase> {
  return apiFetch<Purchase>(`/purchases/${purchaseId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function confirmPurchase(
  purchaseId: number,
): Promise<Purchase> {
  return apiFetch<Purchase>(`/purchases/${purchaseId}/confirm`, {
    method: "PATCH",
  });
}

export async function cancelPurchase(
  purchaseId: number,
): Promise<Purchase> {
  return apiFetch<Purchase>(`/purchases/${purchaseId}/cancel`, {
    method: "PATCH",
  });
}

export async function deletePurchase(
  purchaseId: number,
): Promise<void> {
  await apiFetch<void>(`/purchases/${purchaseId}`, {
    method: "DELETE",
  });
}

export async function getPurchasePayments(
  purchaseId: number,
): Promise<PurchasePayment[]> {
  return apiFetch<PurchasePayment[]>(
    `/purchases/${purchaseId}/payments`,
  );
}

export async function addPurchasePayment(
  purchaseId: number,
  payload: PurchasePaymentCreatePayload,
): Promise<Purchase> {
  return apiFetch<Purchase>(
    `/purchases/${purchaseId}/payments`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function deletePurchasePayment(
  purchaseId: number,
  paymentId: number,
): Promise<Purchase> {
  return apiFetch<Purchase>(
    `/purchases/${purchaseId}/payments/${paymentId}`,
    { method: "DELETE" },
  );
}