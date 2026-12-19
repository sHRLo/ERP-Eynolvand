export interface Warehouse {
  warehouse_id: number;
  branch_id: number | null;
  warehouse_name: string;
  warehouse_type: string;
  is_active: boolean;
}

export interface WarehouseCreatePayload {
  warehouse_name: string;
  warehouse_type: string;
  branch_id?: number | null;
  is_active?: boolean;
}

export type WarehouseUpdatePayload = Partial<WarehouseCreatePayload>;