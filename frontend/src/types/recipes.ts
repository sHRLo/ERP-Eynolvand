export interface RecipeItem {
  recipe_item_id: number;
  component_product_id: number;
  component_product_name: string | null;
  component_barcode: string | null;
  quantity: string;
  unit_id: number;
  unit_name: string | null;
  waste_percent: string;
  sequence_no: number | null;
  notes: string | null;
}

export interface RecipeVersion {
  recipe_version_id: number;
  recipe_id: number;
  version_no: number;
  effective_from: string;
  effective_to: string | null;
  yield_quantity: string;
  yield_unit_id: number;
  yield_unit_name: string | null;
  status: string;
  notes: string | null;
  created_at: string;
}

export interface Recipe {
  recipe_id: number;
  product_id: number;
  product_name: string | null;
  product_barcode: string | null;
  recipe_name: string;
  status: string;

  current_version_id: number | null;
  current_version: RecipeVersion | null;
  items: RecipeItem[];

  labor_cost_type: string;
  labor_cost_value: string;

  energy_cost_type: string;
  energy_cost_value: string;

  overhead_cost_type: string;
  overhead_cost_value: string;

  tax_percent: string;
  profit_margin_percent: string;

  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface RecipeListItem {
  recipe_id: number;
  product_id: number;
  product_name: string | null;
  recipe_name: string;
  status: string;
  item_count: number;
  total_cost: string;
  suggested_price: string;
  updated_at: string;
}

export interface RecipeListResponse {
  items: RecipeListItem[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}

export interface RecipeItemCreatePayload {
  component_product_id: number;
  quantity: number;
  unit_id: number;
  waste_percent?: number;
  sequence_no?: number | null;
  notes?: string | null;
}

export interface RecipeCreatePayload {
  product_id: number;
  recipe_name: string;
  status?: string;

  yield_quantity: number;
  yield_unit_id: number;

  labor_cost_type?: string;
  labor_cost_value?: number;

  energy_cost_type?: string;
  energy_cost_value?: number;

  overhead_cost_type?: string;
  overhead_cost_value?: number;

  tax_percent?: number;
  profit_margin_percent?: number;

  notes?: string | null;
  items: RecipeItemCreatePayload[];
}

export interface RecipeUpdatePayload {
  recipe_name?: string;
  status?: string;

  yield_quantity?: number;
  yield_unit_id?: number;

  labor_cost_type?: string;
  labor_cost_value?: number;

  energy_cost_type?: string;
  energy_cost_value?: number;

  overhead_cost_type?: string;
  overhead_cost_value?: number;

  tax_percent?: number;
  profit_margin_percent?: number;

  notes?: string | null;
  items?: RecipeItemCreatePayload[];
}

export interface RecipeCostItem {
  recipe_item_id: number | null;
  component_product_id: number;
  component_product_name: string | null;
  quantity: string;
  unit_name: string | null;
  waste_percent: string;
  effective_quantity: string;
  average_cost: string;
  item_cost: string;
  has_inventory: boolean;
  warning: string | null;
}

export interface RecipeCostCalculation {
  recipe_id: number | null;
  product_id: number | null;
  product_name: string | null;
  yield_quantity: string;
  yield_unit_name: string | null;

  material_cost: string;
  labor_cost: string;
  energy_cost: string;
  overhead_cost: string;
  total_cost: string;

  tax_percent: string;
  tax_amount: string;
  profit_margin_percent: string;
  suggested_price: string;
  suggested_price_rounded: string;
  final_profit: string;

  items: RecipeCostItem[];
  warnings: string[];
}

export interface RecipeListFilters {
  search?: string;
  status?: string;
  skip?: number;
  limit?: number;
}