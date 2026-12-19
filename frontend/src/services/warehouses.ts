import { apiFetch } from "../lib/api";
import type {
  Warehouse,
  WarehouseCreatePayload,
  WarehouseUpdatePayload,
} from "../types/warehouse";

export async function getWarehouses(
  activeOnly = false,
): Promise<Warehouse[]> {
  const query = activeOnly ? "?active_only=true" : "?active_only=false";
  return apiFetch<Warehouse[]>(`/warehouses${query}`);
}

export async function getWarehouse(id: number): Promise<Warehouse> {
  return apiFetch<Warehouse>(`/warehouses/${id}`);
}

export async function createWarehouse(
  payload: WarehouseCreatePayload,
): Promise<Warehouse> {
  return apiFetch<Warehouse>("/warehouses", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateWarehouse(
  id: number,
  payload: WarehouseUpdatePayload,
): Promise<Warehouse> {
  return apiFetch<Warehouse>(`/warehouses/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function activateWarehouse(id: number): Promise<Warehouse> {
  return apiFetch<Warehouse>(`/warehouses/${id}/activate`, {
    method: "PATCH",
  });
}

export async function deactivateWarehouse(id: number): Promise<Warehouse> {
  return apiFetch<Warehouse>(`/warehouses/${id}/deactivate`, {
    method: "PATCH",
  });
}