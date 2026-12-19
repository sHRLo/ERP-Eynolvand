export interface Customer360Basic {
  customer_id: number;
  customer_name: string;
  mobile: string | null;
  phone: string | null;
  email: string | null;
  national_id: string | null;
  customer_type_id: number | null;
  customer_type_name: string | null;
  referral_source: string | null;
  is_active: boolean;
  description: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface Customer360Address {
  address_id: number;
  address_title: string | null;
  province: string | null;
  city: string | null;
  postal_code: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  is_default: boolean;
  is_active: boolean;
}

export interface Customer360Contact {
  contact_id: number;
  contact_name: string;
  position: string | null;
  mobile: string | null;
  phone: string | null;
  email: string | null;
  is_primary: boolean;
}

export interface Customer360Summary {
  total_orders: number;
  total_purchase_amount: string;
  total_paid_amount: string;
  average_order_value: string;
  last_order_at: string | null;
  current_points: number;
}

export interface Customer360OrderItem {
  order_item_id: number;
  product_id: number;
  product_name: string;
  unit_id: number;
  unit_name: string;
  quantity: string;
  unit_price: string;
  discount_amount: string;
  taxable_amount: string;
  tax_rate: string;
  tax_amount: string;
  line_total: string;
}

export interface Customer360Payment {
  payment_id: number;
  order_id: number | null;
  amount: string;
  payment_date: string;
  method: string;
  reference_no: string | null;
  status: string;
  gateway: string | null;
  tracking_code: string | null;
}

export interface Customer360Order {
  order_id: number;
  order_number: string;
  status: string;
  payment_status: string;
  subtotal: string;
  discount_amount: string;
  taxable_amount: string;
  tax_amount: string;
  shipping_amount: string;
  total_amount: string;
  created_at: string;
  updated_at: string;
  items: Customer360OrderItem[];
  payments: Customer360Payment[];
}

export interface Customer360Loyalty {
  customer_loyalty_id: number;
  loyalty_level_id: number | null;
  loyalty_level_name: string | null;
  current_points: number;
  total_earned_points: number;
  total_redeemed_points: number;
  total_purchase_amount: string;
  last_purchase_at: string | null;
}

export interface Customer360LoyaltyTransaction {
  loyalty_transaction_id: number;
  points: number;
  transaction_type: string;
  reference_type: string | null;
  reference_id: number | null;
  description: string | null;
  created_at: string;
}

export interface Customer360Referral {
  referral_id: number;
  referrer_customer_id: number | null;
  referral_source: string | null;
  created_at: string;
}

export interface Customer360 {
  customer: Customer360Basic;
  addresses: Customer360Address[];
  contacts: Customer360Contact[];
  summary: Customer360Summary;
  orders: Customer360Order[];
  loyalty: Customer360Loyalty | null;
  loyalty_transactions: Customer360LoyaltyTransaction[];
  referrals: Customer360Referral[];
}
