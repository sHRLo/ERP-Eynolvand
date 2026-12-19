export interface SaleItem {
  sale_item_id: number;
  product_id: number;
  product_name: string | null;
  unit_id: number;
  unit_name: string | null;
  quantity: string;
  unit_price: string;
  discount: string;
  tax: string;
  line_total: string;
  cost_amount: string;
  profit_amount: string;
}

export interface SalePayment {
  payment_id: number;
  amount: string;
  method: string;
  status: string;
  payment_account_id: number | null;
  reference_no: string | null;
  payment_date: string | null;
}

export interface Sale {
  sale_id: number;
  sale_number: string;
  invoice_number: string | null;
  customer_id: number | null;
  customer_name: string | null;
  warehouse_id: number | null;
  sale_date: string;
  status: string;
  payment_status: string;
  paid_amount: string;
  remaining_amount: string;
  is_credit: boolean;
  subtotal: string;
  discount: string;
  tax: string;
  total_amount: string;
  items: SaleItem[];
  payments: SalePayment[];
  notes: string | null;
}

export interface SaleListItem {
  sale_id: number;
  sale_number: string;
  invoice_number: string | null;
  customer_id: number | null;
  customer_name: string | null;
  sale_date: string;
  status: string;
  payment_status: string;
  paid_amount: string;
  total_amount: string;
  remaining_amount: string;
}

export interface SaleListResponse {
  items: SaleListItem[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}

export interface SaleItemCreatePayload {
  product_id: number;
  quantity: number;
  unit_price: number;
  discount?: number;
  tax?: number;
}

export interface SalePaymentCreatePayload {
  amount: number;
  method: string;
  payment_account_id?: number | null;
  status?: string;
  reference_no?: string | null;
  notes?: string | null;
}

export interface SaleCreatePayload {
  customer_id?: number | null;
  warehouse_id: number;
  sales_order_id?: number | null;
  sale_date?: string | null;
  is_credit?: boolean;
  items: SaleItemCreatePayload[];
  payment?: SalePaymentCreatePayload | null;
  notes?: string | null;
}

export interface SaleUpdatePayload {
  customer_id?: number | null;
  warehouse_id?: number | null;
  sale_date?: string | null;
  items: SaleItemCreatePayload[];
  notes?: string | null;
}

export interface SaleListFilters {
  search?: string;
  customer_id?: number;
  status?: string;
  payment_status?: string;
  sale_date_from?: string;
  sale_date_to?: string;
  skip?: number;
  limit?: number;
}

export interface PaymentAccount {
  payment_account_id: number;
  account_name: string;
  account_type: string;
  bank_name: string | null;
  account_number: string | null;
  card_number: string | null;
  is_active: boolean;
}