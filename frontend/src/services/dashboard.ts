import { apiFetch } from "../lib/api";
import type {
  DashboardAlertsResponse,
  DashboardKpi,
  RecentActivitiesResponse,
  SalesTrendResponse,
  TopCustomerResponse,
  TopProductResponse,
} from "../types/dashboard";

export async function getDashboardKpi(): Promise<DashboardKpi> {
  return apiFetch<DashboardKpi>("/dashboard/kpi");
}

export async function getDashboardAlerts(): Promise<DashboardAlertsResponse> {
  return apiFetch<DashboardAlertsResponse>("/dashboard/alerts");
}

export async function getSalesTrend(
  days: number = 30,
): Promise<SalesTrendResponse> {
  return apiFetch<SalesTrendResponse>(
    `/dashboard/sales-trend?days=${days}`,
  );
}

export async function getTopProducts(
  days: number = 30,
  limit: number = 5,
): Promise<TopProductResponse> {
  return apiFetch<TopProductResponse>(
    `/dashboard/top-products?days=${days}&limit=${limit}`,
  );
}

export async function getTopCustomers(
  days: number = 30,
  limit: number = 5,
): Promise<TopCustomerResponse> {
  return apiFetch<TopCustomerResponse>(
    `/dashboard/top-customers?days=${days}&limit=${limit}`,
  );
}

export async function getRecentActivities(
  limit: number = 10,
): Promise<RecentActivitiesResponse> {
  return apiFetch<RecentActivitiesResponse>(
    `/dashboard/recent-activities?limit=${limit}`,
  );
}