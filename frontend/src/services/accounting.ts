import { apiFetch } from "../lib/api";
import type {
  AccountLedger,
  ChartOfAccount,
  JournalEntryListResponse,
} from "../types/accounting";

export async function getChartOfAccounts(): Promise<ChartOfAccount[]> {
  return apiFetch<ChartOfAccount[]>("/accounting/accounts");
}

export async function getJournalEntries(params: {
  date_from?: string;
  date_to?: string;
  source_type?: string;
  skip?: number;
  limit?: number;
} = {}): Promise<JournalEntryListResponse> {
  const searchParams = new URLSearchParams();

  if (params.date_from) searchParams.set("date_from", params.date_from);
  if (params.date_to) searchParams.set("date_to", params.date_to);
  if (params.source_type) searchParams.set("source_type", params.source_type);
  if (params.skip !== undefined) searchParams.set("skip", String(params.skip));
  if (params.limit !== undefined) searchParams.set("limit", String(params.limit));

  const query = searchParams.toString();
  return apiFetch<JournalEntryListResponse>(
    query ? `/accounting/journal-entries?${query}` : "/accounting/journal-entries",
  );
}

export async function getAccountLedger(
  accountId: number,
  params: { date_from?: string; date_to?: string } = {},
): Promise<AccountLedger> {
  const searchParams = new URLSearchParams();
  if (params.date_from) searchParams.set("date_from", params.date_from);
  if (params.date_to) searchParams.set("date_to", params.date_to);

  const query = searchParams.toString();
  return apiFetch<AccountLedger>(
    query
      ? `/accounting/accounts/${accountId}/ledger?${query}`
      : `/accounting/accounts/${accountId}/ledger`,
  );
}