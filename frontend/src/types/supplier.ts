export interface Supplier {
  supplier_id: number;
  supplier_name: string;
  mobile: string | null;
  phone: string | null;
  email: string | null;
  national_id: string | null;
  economic_code: string | null;
  address: string | null;
  postal_code: string | null;
  contact_person: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  purchase_count: number;
}

export interface SuppliersResponse {
  items: Supplier[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}

export interface GetSuppliersParams {
  search?: string;
  active_only?: boolean;
  skip?: number;
  limit?: number;
}

export interface SupplierCreatePayload {
  supplier_name: string;
  mobile?: string | null;
  phone?: string | null;
  email?: string | null;
  national_id?: string | null;
  economic_code?: string | null;
  address?: string | null;
  postal_code?: string | null;
  contact_person?: string | null;
  notes?: string | null;
  is_active?: boolean;
}

export type SupplierUpdatePayload = Partial<SupplierCreatePayload>;