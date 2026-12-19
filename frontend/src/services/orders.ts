import { apiFetch } from "../lib/api";
import type {
  GetOrdersParams,
  Order,
  OrderListResponse,
  OrderStatusUpdatePayload,
} from "../types/order";

export async function getOnlineOrders(
  params: GetOrdersParams = {},
): Promise<OrderListResponse> {
  const searchParams = new URLSearchParams();

  if (params.status) {
    searchParams.set("status", params.status);
  }
  if (params.search?.trim()) {
    searchParams.set("search", params.search.trim());
  }
  if (params.skip !== undefined) {
    searchParams.set("skip", String(params.skip));
  }
  if (params.limit !== undefined) {
    searchParams.set("limit", String(params.limit));
  }

  const query = searchParams.toString();

  return apiFetch<OrderListResponse>(
    query ? `/online-orders?${query}` : "/online-orders",
  );
}

export async function getOnlineOrder(orderId: number): Promise<Order> {
  return apiFetch<Order>(`/online-orders/${orderId}`);
}

export async function updateOnlineOrderStatus(
  orderId: number,
  payload: OrderStatusUpdatePayload,
): Promise<Order> {
  return apiFetch<Order>(`/online-orders/${orderId}/status`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}