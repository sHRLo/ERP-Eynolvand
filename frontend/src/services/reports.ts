import { apiFetch } from "../lib/api";
import type {
  BalanceSheet,
  IncomeStatement,
} from "../types/reports";

export async function getIncomeStatement(params: {
  date_from?: string;
  date_to?: string;
} = {}): Promise<IncomeStatement> {
  const searchParams = new URLSearchParams();
  if (params.date_from) searchParams.set("date_from", params.date_from);
  if (params.date_to) searchParams.set("date_to", params.date_to);

  const query = searchParams.toString();
  return apiFetch<IncomeStatement>(
    query ? `/reports/income-statement?${query}` : "/reports/income-statement",
  );
}

export async function getBalanceSheet(params: {
  as_of_date?: string;
} = {}): Promise<BalanceSheet> {
  const searchParams = new URLSearchParams();
  if (params.as_of_date) searchParams.set("as_of_date", params.as_of_date);

  const query = searchParams.toString();
  return apiFetch<BalanceSheet>(
    query ? `/reports/balance-sheet?${query}` : "/reports/balance-sheet",
  );
}