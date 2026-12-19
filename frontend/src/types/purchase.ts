export interface PurchaseItem {
  purchase_item_id: number;
  product_id: number;
  product_name: string | null;
  unit_id: number | null;
  unit_name: string | null;
  lot_id: number | null;
  quantity: string;
  unit_price: string;
  discount: string;
  tax: string;
  line_total: string;
}

export interface PurchasePayment {
  payment_id: number;
  amount: string;
  method: string;
  status: string;
  payment_account_id: number | null;
  reference_no: string | null;
  payment_date: string | null;
}

export interface Purchase {
  purchase_id: number;
  purchase_number: string;
  supplier_id: number;
  supplier_name: string | null;
  warehouse_id: number | null;
  supplier_invoice_number: string | null;
  purchase_date: string;
  status: string;
  subtotal: string;
  discount: string;
  tax: string;
  total_amount: string;
  paid_amount: string;
  remaining_amount: string;
  payment_status: string;
  items: PurchaseItem[];
  payments: PurchasePayment[];
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface PurchaseListItem {
  purchase_id: number;
  purchase_number: string;
  supplier_id: number;
  supplier_name: string | null;
  purchase_date: string;
  status: string;
  payment_status: string;
  total_amount: string;
  paid_amount: string;
  remaining_amount: string;
}

export interface PurchaseListResponse {
  items: PurchaseListItem[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}

export interface PurchaseItemCreatePayload {
  product_id: number;
  quantity: number;
  unit_price: number;
  discount?: number;
  tax?: number;
  lot_id?: number | null;
}

export interface PurchasePaymentCreatePayload {
  amount: number;
  method: string;
  payment_account_id?: number | null;
  status?: string;
  reference_no?: string | null;
  notes?: string | null;
}

export interface PurchaseCreatePayload {
  supplier_id: number;
  warehouse_id?: number | null;
  supplier_invoice_number?: string | null;
  purchase_date?: string | null;
  status?: string;
  items: PurchaseItemCreatePayload[];
  payment?: PurchasePaymentCreatePayload | null;
  notes?: string | null;
}

export interface PurchaseUpdatePayload {
  supplier_id?: number;
  warehouse_id?: number | null;
  supplier_invoice_number?: string | null;
  purchase_date?: string | null;
  items?: PurchaseItemCreatePayload[];
  notes?: string | null;
}

export interface PurchaseListFilters {
  search?: string;
  supplier_id?: number;
  status?: string;
  payment_status?: string;
  skip?: number;
  limit?: number;
}