export interface Customer {
  customer_id: number;
  customer_name: string;
  mobile: string | null;
  phone: string | null;
  email: string | null;
  national_id: string | null;
  address: string | null;
  customer_type_id: number | null;
  customer_type_name: string | null;
  referrer_customer_id: number | null;
  referrer_customer_name: string | null;
  referral_source: string | null;
  is_active: boolean;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface CustomersResponse {
  items: Customer[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}

export interface GetCustomersParams {
  search?: string;
  customer_type_id?: number;
  active_only?: boolean;
  skip?: number;
  limit?: number;
}

export interface CustomerType {
  customer_type_id: number;
  type_name: string;
  is_active: boolean;
  created_at: string;
}

export type CustomerDetail = Customer;

export interface CustomerCreatePayload {
  customer_name: string;
  mobile?: string | null;
  phone?: string | null;
  email?: string | null;
  national_id?: string | null;
  address?: string | null;
  customer_type_id?: number | null;
  referrer_customer_id?: number | null;
  referral_source?: string | null;
  is_active?: boolean;
  description?: string | null;
}

export type CustomerUpdatePayload = Partial<CustomerCreatePayload>;
export interface CustomerAccount {
  customer_account_id: number;
  customer_id: number;
  credit_limit: string;
  current_balance: string;
  payment_term_days: number;
  is_credit_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface CustomerAccountUpdatePayload {
  is_credit_enabled?: boolean;
  credit_limit?: number;
  payment_term_days?: number;
}

export interface CustomerAddress {
  address_id: number;
  address_title: string | null;
  province: string | null;
  city: string | null;
  postal_code: string | null;
  address: string;
  latitude: number | null;
  longitude: number | null;
  is_default: boolean;
  is_active: boolean;
}

export interface CustomerContact {
  contact_id: number;
  contact_name: string;
  position: string | null;
  mobile: string | null;
  phone: string | null;
  email: string | null;
  is_primary: boolean;
}