export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  order_item_id: number;
  product_id: number;
  product_name: string;
  unit_id: number;
  unit_name: string;
  quantity: string;
  unit_price: string;
  line_total: string;
}

export interface Order {
  order_id: number;
  order_number: string;
  customer_id: number;
  customer_name: string | null;
  customer_mobile: string | null;
  status: OrderStatus;
  payment_status: string;
  subtotal: string;
  discount_amount: string;
  taxable_amount: string;
  tax_amount: string;
  shipping_amount: string;
  total_amount: string;
  shipping_name: string;
  shipping_mobile: string;
  shipping_province: string | null;
  shipping_city: string | null;
  shipping_postal_code: string | null;
  shipping_address: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}

export interface OrderListItem {
  order_id: number;
  order_number: string;
  customer_id: number;
  customer_name: string | null;
  customer_mobile: string | null;
  status: OrderStatus;
  total_amount: string;
  shipping_city: string | null;
  created_at: string;
}

export interface OrderListResponse {
  items: OrderListItem[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}

export interface GetOrdersParams {
  status?: string;
  search?: string;
  skip?: number;
  limit?: number;
}

export interface OrderStatusUpdatePayload {
  status: OrderStatus;
  notes?: string | null;
}