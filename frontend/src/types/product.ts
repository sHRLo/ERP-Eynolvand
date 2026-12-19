export type ProductType =
  | "raw_material"
  | "finished_good"
  | "packaging"
  | "workshop_consumable"
  | "fixed_asset";

export interface Product {
  product_id: number;
  barcode: string | null;
  product_name: string;
  product_group_id: number;
  product_group_name: string | null;
  unit_id: number;
  unit_name: string | null;
  unit_symbol: string | null;
  product_type: ProductType;
  weight: string | null;
  status: boolean;
  sale_price: string;
  profit_margin: string;
  description: string | null;
  highest_cost: string | null;
  computed_sale_price: string | null;
  has_recipe: boolean;
}

export interface ProductGroup {
  product_group_id: number;
  group_name: string;
}

export interface Unit {
  unit_id: number;
  unit_name: string;
  unit_symbol: string | null;
  unit_group: string | null;
  conversion_factor: string | null;
}

export interface ProductsResponse {
  items: Product[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}

export interface GetProductsParams {
  search?: string;
  product_group_id?: number;
  product_type?: ProductType;
  active_only?: boolean;
  skip?: number;
  limit?: number;
}

export interface ProductCreatePayload {
  product_name: string;
  product_group_id: number;
  unit_id: number;
  product_type: ProductType;
  weight?: number | null;
  status?: boolean;
  sale_price?: number;
  profit_margin?: number;
  description?: string | null;
  barcode?: string | null;
}

export type ProductUpdatePayload = Partial<ProductCreatePayload>;