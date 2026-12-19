import { apiFetch } from "../lib/api";
import type {
  PaymentAccount,
  Sale,
  SaleCreatePayload,
  SaleListFilters,
  SaleListResponse,
  SalePayment,
  SalePaymentCreatePayload,
  SaleUpdatePayload,
} from "../types/sale";

export async function getSales(
  params: SaleListFilters = {},
): Promise<SaleListResponse> {
  const searchParams = new URLSearchParams();

  if (params.search) {
    searchParams.set("search", params.search);
  }
  if (params.customer_id !== undefined) {
    searchParams.set("customer_id", String(params.customer_id));
  }
  if (params.status) {
    searchParams.set("status", params.status);
  }
  if (params.payment_status) {
    searchParams.set("payment_status", params.payment_status);
  }
  if (params.sale_date_from) {
    searchParams.set("sale_date_from", params.sale_date_from);
  }
  if (params.sale_date_to) {
    searchParams.set("sale_date_to", params.sale_date_to);
  }
  if (params.skip !== undefined) {
    searchParams.set("skip", String(params.skip));
  }
  if (params.limit !== undefined) {
    searchParams.set("limit", String(params.limit));
  }

  const query = searchParams.toString();

  return apiFetch<SaleListResponse>(
    query ? `/sales?${query}` : "/sales",
  );
}

export async function getSaleDetail(
  saleId: number,
): Promise<Sale> {
  return apiFetch<Sale>(`/sales/${saleId}`);
}

export async function createSale(
  payload: SaleCreatePayload,
): Promise<Sale> {
  return apiFetch<Sale>("/sales", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateSale(
  saleId: number,
  payload: SaleUpdatePayload,
): Promise<Sale> {
  return apiFetch<Sale>(`/sales/${saleId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function returnSale(saleId: number): Promise<Sale> {
  return apiFetch<Sale>(`/sales/${saleId}/return`, {
    method: "POST",
  });
}

export async function deleteSale(saleId: number): Promise<void> {
  await apiFetch<void>(`/sales/${saleId}`, {
    method: "DELETE",
  });
}

export async function getSalePayments(
  saleId: number,
): Promise<SalePayment[]> {
  return apiFetch<SalePayment[]>(`/sales/${saleId}/payments`);
}

export async function addSalePayment(
  saleId: number,
  payload: SalePaymentCreatePayload,
): Promise<Sale> {
  return apiFetch<Sale>(`/sales/${saleId}/payments`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function deleteSalePayment(
  saleId: number,
  paymentId: number,
): Promise<Sale> {
  return apiFetch<Sale>(
    `/sales/${saleId}/payments/${paymentId}`,
    {
      method: "DELETE",
    },
  );
}

export async function getPaymentAccounts(): Promise<
  PaymentAccount[]
> {
  return apiFetch<PaymentAccount[]>("/payment-accounts");
}