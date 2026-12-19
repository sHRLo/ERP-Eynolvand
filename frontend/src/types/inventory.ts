export interface InventoryBalance {
  inventory_balance_id: number;
  product_id: number;
  product_name: string | null;
  product_barcode: string | null;
  unit_id: number | null;
  unit_name: string | null;
  unit_group: string | null;
  warehouse_id: number;
  warehouse_name: string | null;
  warehouse_type: string | null;

  quantity: string;
  reserved_quantity: string;
  available_quantity: string;

  average_cost: string;
  highest_cost: string;
  total_value: string;

  min_stock: string;
  reorder_point: string;
  max_stock: string;

  location_code: string | null;
  notes: string | null;

  stock_status: string;
  below_min: boolean;
  below_reorder: boolean;
  above_max: boolean;
}

export interface InventoryBalanceListResponse {
  items: InventoryBalance[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}

export interface InventoryMovement {
  inventory_transaction_id: number;
  product_id: number;
  product_name: string | null;
  warehouse_id: number;
  warehouse_name: string | null;
  transaction_type: string;
  reference_type: string | null;
  reference_id: number | null;
  counterpart_warehouse_id: number | null;
  counterpart_warehouse_name: string | null;
  transfer_group_id: string | null;
  quantity: string;
  unit_id: number;
  unit_name: string | null;
  unit_cost: string;
  total_cost: string;
  quantity_before: string | null;
  quantity_after: string | null;
  notes: string | null;
  transaction_date: string;
  created_at: string;
}

export interface InventoryMovementListResponse {
  items: InventoryMovement[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}

export interface ProductInventoryDetail {
  product_id: number;
  product_name: string;
  product_barcode: string | null;
  unit_id: number | null;
  unit_name: string | null;
  total_quantity: string;
  total_reserved: string;
  total_available: string;
  total_value: string;
  balances: InventoryBalance[];
}

export interface InventoryListFilters {
  search?: string;
  warehouse_id?: number;
  product_id?: number;
  only_in_stock?: boolean;
  only_below_min?: boolean;
  only_below_reorder?: boolean;
  skip?: number;
  limit?: number;
}

export interface InventoryMovementFilters {
  product_id?: number;
  warehouse_id?: number;
  transaction_type?: string;
  date_from?: string;
  date_to?: string;
  skip?: number;
  limit?: number;
}

export interface InventoryWarehouseOption {
  warehouse_id: number;
  warehouse_name: string;
  warehouse_type: string;
}

export interface InventoryAlert {
  product_id: number;
  product_name: string;
  product_barcode: string | null;
  unit_name: string | null;
  warehouse_id: number;
  warehouse_name: string | null;
  quantity: string;
  min_stock: string;
  reorder_point: string;
  alert_type: string;
}

export interface InventoryAlertsResponse {
  items: InventoryAlert[];
  total: number;
}

export interface AdjustmentCreatePayload {
  product_id: number;
  warehouse_id: number;
  new_quantity: number;
  unit_cost?: number;
  notes?: string | null;
}

export interface TransferCreatePayload {
  product_id: number;
  from_warehouse_id: number;
  to_warehouse_id: number;
  quantity: number;
  notes?: string | null;
}

export interface WasteCreatePayload {
  product_id: number;
  warehouse_id: number;
  quantity: number;
  reason?: string | null;
  notes?: string | null;
}

export interface StockThresholdUpdatePayload {
  min_stock?: number;
  reorder_point?: number;
  max_stock?: number;
  location_code?: string | null;
  notes?: string | null;
}