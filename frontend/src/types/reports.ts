export interface AccountBalance {
  account_id: number;
  account_code: string;
  account_name: string;
  account_type: string;
  total_debit: string;
  total_credit: string;
  balance: string;
}

export interface IncomeStatement {
  start_date: string | null;
  end_date: string | null;
  total_revenue: string;
  total_expense: string;
  net_profit: string;
  revenues: AccountBalance[];
  expenses: AccountBalance[];
}

export interface BalanceSheet {
  as_of_date: string | null;
  total_assets: string;
  total_liabilities: string;
  total_equity: string;
  assets: AccountBalance[];
  liabilities: AccountBalance[];
  equity: AccountBalance[];
}