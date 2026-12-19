import { apiFetch } from "../lib/api";
import type {
  AdjustmentCreatePayload,
  InventoryAlertsResponse,
  InventoryBalance,
  InventoryBalanceListResponse,
  InventoryListFilters,
  InventoryMovementFilters,
  InventoryMovementListResponse,
  InventoryWarehouseOption,
  ProductInventoryDetail,
  StockThresholdUpdatePayload,
  TransferCreatePayload,
  WasteCreatePayload,
} from "../types/inventory";

export async function getInventoryBalances(
  params: InventoryListFilters = {},
): Promise<InventoryBalanceListResponse> {
  const sp = new URLSearchParams();

  if (params.search?.trim()) sp.set("search", params.search.trim());
  if (params.warehouse_id !== undefined)
    sp.set("warehouse_id", String(params.warehouse_id));
  if (params.product_id !== undefined)
    sp.set("product_id", String(params.product_id));
  if (params.only_in_stock !== undefined)
    sp.set("only_in_stock", String(params.only_in_stock));
  if (params.only_below_min !== undefined)
    sp.set("only_below_min", String(params.only_below_min));
  if (params.only_below_reorder !== undefined)
    sp.set("only_below_reorder", String(params.only_below_reorder));
  if (params.skip !== undefined) sp.set("skip", String(params.skip));
  if (params.limit !== undefined) sp.set("limit", String(params.limit));

  const q = sp.toString();

  return apiFetch<InventoryBalanceListResponse>(
    q ? `/inventory?${q}` : "/inventory",
  );
}

export async function getProductInventory(
  productId: number,
): Promise<ProductInventoryDetail> {
  return apiFetch<ProductInventoryDetail>(
    `/inventory/products/${productId}`,
  );
}

export async function getInventoryMovements(
  params: InventoryMovementFilters = {},
): Promise<InventoryMovementListResponse> {
  const sp = new URLSearchParams();

  if (params.product_id !== undefined)
    sp.set("product_id", String(params.product_id));
  if (params.warehouse_id !== undefined)
    sp.set("warehouse_id", String(params.warehouse_id));
  if (params.transaction_type)
    sp.set("transaction_type", params.transaction_type);
  if (params.date_from) sp.set("date_from", params.date_from);
  if (params.date_to) sp.set("date_to", params.date_to);
  if (params.skip !== undefined) sp.set("skip", String(params.skip));
  if (params.limit !== undefined) sp.set("limit", String(params.limit));

  const q = sp.toString();

  return apiFetch<InventoryMovementListResponse>(
    q ? `/inventory/movements?${q}` : "/inventory/movements",
  );
}

export async function getInventoryWarehouses(): Promise<
  InventoryWarehouseOption[]
> {
  return apiFetch<InventoryWarehouseOption[]>(
    "/inventory/warehouses",
  );
}

export async function getInventoryAlerts(
  warehouseId?: number,
): Promise<InventoryAlertsResponse> {
  const q = warehouseId !== undefined
    ? `?warehouse_id=${warehouseId}`
    : "";
  return apiFetch<InventoryAlertsResponse>(
    `/inventory/alerts${q}`,
  );
}

export async function createAdjustment(
  payload: AdjustmentCreatePayload,
): Promise<InventoryBalance> {
  return apiFetch<InventoryBalance>("/inventory/adjustment", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function createTransfer(
  payload: TransferCreatePayload,
): Promise<InventoryBalance[]> {
  return apiFetch<InventoryBalance[]>("/inventory/transfer", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function createWaste(
  payload: WasteCreatePayload,
): Promise<InventoryBalance> {
  return apiFetch<InventoryBalance>("/inventory/waste", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateStockThresholds(
  balanceId: number,
  payload: StockThresholdUpdatePayload,
): Promise<InventoryBalance> {
  return apiFetch<InventoryBalance>(
    `/inventory/balances/${balanceId}/thresholds`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export interface InitialStockItem {
  product_id: number;
  warehouse_id: number;
  quantity: number;
  unit_cost: number;
}

export async function setInitialStock(payload: {
  items: InitialStockItem[];
  notes?: string | null;
}) {
  return apiFetch<any[]>("/inventory/initial-stock", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}