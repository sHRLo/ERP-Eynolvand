export interface SalesOrderItem {
  sales_order_item_id: number;
  product_id: number;
  product_name: string | null;
  unit_id: number;
  unit_name: string | null;
  quantity: string;
  unit_price: string;
  discount: string;
  tax: string;
  line_total: string;
}

export interface SalesOrder {
  sales_order_id: number;
  order_number: string;
  customer_id: number | null;
  customer_name: string | null;
  order_date: string;
  channel: string;
  status: string;
  subtotal: string;
  discount: string;
  tax: string;
  total_amount: string;
  items: SalesOrderItem[];
  has_sale: boolean;
}

export interface SalesOrderListItem {
  sales_order_id: number;
  order_number: string;
  customer_id: number | null;
  customer_name: string | null;
  order_date: string;
  channel: string;
  status: string;
  total_amount: string;
  has_sale: boolean;
}

export interface SalesOrderListResponse {
  items: SalesOrderListItem[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}

export interface SalesOrderItemCreatePayload {
  product_id: number;
  quantity: number;
  unit_price: number;
  discount?: number;
  tax?: number;
}

export interface SalesOrderCreatePayload {
  customer_id?: number | null;
  channel: string;
  items: SalesOrderItemCreatePayload[];
}

export interface SalesOrderUpdatePayload {
  customer_id?: number | null;
  channel?: string;
  status?: string;
  items?: SalesOrderItemCreatePayload[];
}
