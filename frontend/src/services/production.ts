import { apiFetch } from "../lib/api";
import type {
  GetProductionOrdersParams,
  ProductionCompletePayload,
  ProductionOrder,
  ProductionOrderCreatePayload,
  ProductionOrderListResponse,
  ProductionOrderUpdatePayload,
} from "../types/production";

export async function getProductionOrders(
  params: GetProductionOrdersParams = {},
): Promise<ProductionOrderListResponse> {
  const searchParams = new URLSearchParams();

  if (params.status) {
    searchParams.set("status", params.status);
  }
  if (params.product_id !== undefined) {
    searchParams.set("product_id", String(params.product_id));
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

  return apiFetch<ProductionOrderListResponse>(
    query ? `/production?${query}` : "/production",
  );
}

export async function getProductionOrder(
  orderId: number,
): Promise<ProductionOrder> {
  return apiFetch<ProductionOrder>(`/production/${orderId}`);
}

export async function createProductionOrder(
  payload: ProductionOrderCreatePayload,
): Promise<ProductionOrder> {
  return apiFetch<ProductionOrder>("/production", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateProductionOrder(
  orderId: number,
  payload: ProductionOrderUpdatePayload,
): Promise<ProductionOrder> {
  return apiFetch<ProductionOrder>(`/production/${orderId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function approveProductionOrder(
  orderId: number,
): Promise<ProductionOrder> {
  return apiFetch<ProductionOrder>(
    `/production/${orderId}/approve`,
    { method: "PATCH" },
  );
}

export async function startProductionOrder(
  orderId: number,
): Promise<ProductionOrder> {
  return apiFetch<ProductionOrder>(
    `/production/${orderId}/start`,
    { method: "PATCH" },
  );
}

export async function completeProductionOrder(
  orderId: number,
  payload: ProductionCompletePayload,
): Promise<ProductionOrder> {
  return apiFetch<ProductionOrder>(
    `/production/${orderId}/complete`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export async function cancelProductionOrder(
  orderId: number,
): Promise<ProductionOrder> {
  return apiFetch<ProductionOrder>(
    `/production/${orderId}/cancel`,
    { method: "PATCH" },
  );
}