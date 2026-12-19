import { apiFetch } from "../lib/api";
import type {
  SalesOrder,
  SalesOrderCreatePayload,
  SalesOrderListResponse,
  SalesOrderUpdatePayload,
} from "../types/salesOrder";

export async function getSalesOrders(
  params: {
    customer_id?: number;
    skip?: number;
    limit?: number;
  } = {},
): Promise<SalesOrderListResponse> {
  const searchParams = new URLSearchParams();

  if (params.customer_id !== undefined) {
    searchParams.set("customer_id", String(params.customer_id));
  }
  if (params.skip !== undefined) {
    searchParams.set("skip", String(params.skip));
  }
  if (params.limit !== undefined) {
    searchParams.set("limit", String(params.limit));
  }

  const query = searchParams.toString();

  return apiFetch<SalesOrderListResponse>(
    query ? `/sales-orders?${query}` : "/sales-orders",
  );
}

export async function getSalesOrderDetail(
  salesOrderId: number,
): Promise<SalesOrder> {
  return apiFetch<SalesOrder>(`/sales-orders/${salesOrderId}`);
}

export async function createSalesOrder(
  payload: SalesOrderCreatePayload,
): Promise<SalesOrder> {
  return apiFetch<SalesOrder>("/sales-orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateSalesOrder(
  salesOrderId: number,
  payload: SalesOrderUpdatePayload,
): Promise<SalesOrder> {
  return apiFetch<SalesOrder>(`/sales-orders/${salesOrderId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function deleteSalesOrder(
  salesOrderId: number,
): Promise<void> {
  await apiFetch<void>(`/sales-orders/${salesOrderId}`, {
    method: "DELETE",
  });
}
