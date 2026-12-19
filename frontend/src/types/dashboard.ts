export interface DashboardKpi {
  sales_today: string;
  sales_today_count: number;
  sales_this_month: string;
  sales_this_month_count: number;
  purchases_this_month: string;
  purchases_this_month_count: number;
  profit_this_month: string;
  inventory_value: string;
  receivable_amount: string;
  payable_amount: string;
  active_customers: number;
  total_products: number;
}

export interface DashboardAlert {
  alert_type: string;
  title: string;
  message: string;
  link: string | null;
}

export interface DashboardAlertsResponse {
  items: DashboardAlert[];
  total: number;
}

export interface SalesTrendPoint {
  date: string;
  total_amount: string;
  total_count: number;
}

export interface SalesTrendResponse {
  points: SalesTrendPoint[];
}

export interface TopProduct {
  product_id: number;
  product_name: string;
  total_quantity: string;
  total_amount: string;
  unit_name: string | null;
}

export interface TopProductResponse {
  items: TopProduct[];
}

export interface TopCustomer {
  customer_id: number | null;
  customer_name: string;
  total_amount: string;
  sales_count: number;
}

export interface TopCustomerResponse {
  items: TopCustomer[];
}

export interface RecentActivity {
  activity_type: string;
  reference_id: number;
  reference_number: string | null;
  title: string;
  subtitle: string | null;
  amount: string | null;
  date: string;
}

export interface RecentActivitiesResponse {
  items: RecentActivity[];
}