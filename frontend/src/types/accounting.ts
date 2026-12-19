export interface ChartOfAccount {
  account_id: number;
  account_code: string;
  account_name: string;
  parent_account_id: number | null;
  account_type: string;
  normal_balance: string;
  is_active: boolean;
}

export interface JournalLine {
  journal_entry_item_id: number;
  account_id: number;
  account_code: string | null;
  account_name: string | null;
  debit: string;
  credit: string;
  description: string | null;
}

export interface JournalEntry {
  journal_entry_id: number;
  period_id: number;
  entry_date: string;
  source_type: string | null;
  source_id: number | null;
  description: string | null;
  status: string;
  created_at: string;
  lines: JournalLine[];
}

export interface JournalEntryListResponse {
  items: JournalEntry[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}

export interface AccountLedgerLine {
  journal_entry_id: number;
  entry_date: string;
  description: string | null;
  debit: string;
  credit: string;
  balance: string;
}

export interface AccountLedger {
  account_id: number;
  account_code: string;
  account_name: string;
  normal_balance: string;
  start_date: string | null;
  end_date: string | null;
  opening_balance: string;
  total_debit: string;
  total_credit: string;
  closing_balance: string;
  lines: AccountLedgerLine[];
}