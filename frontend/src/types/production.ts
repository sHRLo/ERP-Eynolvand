export interface ProductionMaterial {
  production_material_id: number;
  product_id: number;
  product_name: string | null;
  unit_id: number;
  unit_name: string | null;
  planned_quantity: string;
  actual_quantity: string;
  lot_id: number | null;
  warehouse_id: number;
  warehouse_name: string | null;
}

export interface ProductionOutput {
  production_output_id: number;
  product_id: number;
  product_name: string | null;
  quantity: string;
  unit_id: number;
  unit_name: string | null;
  lot_id: number | null;
  warehouse_id: number;
  warehouse_name: string | null;
}

export interface ProductionWaste {
  production_waste_id: number;
  product_id: number;
  product_name: string | null;
  quantity: string;
  unit_id: number;
  unit_name: string | null;
  reason: string | null;
}

export type ProductionStatus =
  | "draft"
  | "approved"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface ProductionOrder {
  production_order_id: number;
  production_number: string | null;
  sales_order_id: number | null;
  product_id: number;
  product_name: string | null;
  product_barcode: string | null;
  recipe_version_id: number;
  warehouse_id: number;
  warehouse_name: string | null;
  planned_quantity: string;
  actual_quantity: string;
  production_unit_id: number;
  production_unit_name: string | null;
  planned_start: string | null;
  planned_end: string | null;
  actual_start: string | null;
  actual_end: string | null;
  status: ProductionStatus;
  created_by: number | null;
  created_by_name: string | null;
  approved_by: number | null;
  approved_by_name: string | null;
  created_at: string;
  updated_at: string;
  materials: ProductionMaterial[];
  outputs: ProductionOutput[];
  wastes: ProductionWaste[];
}

export interface ProductionOrderListItem {
  production_order_id: number;
  production_number: string | null;
  sales_order_id: number | null;
  product_id: number;
  product_name: string | null;
  warehouse_id: number;
  warehouse_name: string | null;
  planned_quantity: string;
  actual_quantity: string;
  production_unit_name: string | null;
  status: ProductionStatus;
  planned_start: string | null;
  planned_end: string | null;
  created_at: string;
}

export interface ProductionOrderListResponse {
  items: ProductionOrderListItem[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}

export interface ProductionOrderCreatePayload {
  product_id: number;
  recipe_version_id?: number | null;
  warehouse_id: number;
  planned_quantity: number;
  planned_start?: string | null;
  planned_end?: string | null;
  sales_order_id?: number | null;
  notes?: string | null;
}

export interface ProductionOrderUpdatePayload {
  planned_quantity?: number;
  planned_start?: string | null;
  planned_end?: string | null;
  warehouse_id?: number;
}

export interface ProductionOutputCreatePayload {
  product_id: number;
  quantity: number;
  unit_id: number;
  lot_id?: number | null;
  warehouse_id: number;
}

export interface ProductionWasteCreatePayload {
  product_id: number;
  quantity: number;
  unit_id: number;
  reason?: string | null;
}

export interface ProductionCompletePayload {
  actual_quantity: number;
  outputs?: ProductionOutputCreatePayload[];
  wastes?: ProductionWasteCreatePayload[];
}

export interface GetProductionOrdersParams {
  status?: string;
  product_id?: number;
  search?: string;
  skip?: number;
  limit?: number;
}