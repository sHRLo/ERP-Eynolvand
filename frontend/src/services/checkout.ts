import { apiFetch } from "../lib/api";

export interface CheckoutPayload {
  customer_name: string;
  mobile: string;
  email?: string;
  shipping_province?: string;
  shipping_city?: string;
  shipping_address: string;
  shipping_postal_code?: string;
  referral_source?: string;
  referrer_customer_id?: number;
  notes?: string;
  items: { product_id: number; quantity: number }[];
}

export interface TrackOrderItem {
  order_item_id: number;
  product_id: number;
  product_name: string;
  unit_id: number;
  unit_name: string;
  quantity: string;
  unit_price: string;
  line_total: string;
}

export interface TrackOrder {
  order_number: string;
  status: string;
  created_at: string;
  total_amount: string;
  items: TrackOrderItem[];
}

export async function submitCheckout(payload: CheckoutPayload) {
  return apiFetch<{ order_id: number; order_number: string; status: string }>("/checkout", {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuth: true, // این API نیاز به لاگین نداره
  });
}

export async function trackCheckout(payload: {
  mobile: string;
  order_number?: string | null;
}) {
  return apiFetch<TrackOrder[]>("/checkout/track", {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuth: true,
  });
}