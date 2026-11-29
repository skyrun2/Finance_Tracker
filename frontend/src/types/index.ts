export interface Account {
  id: string
  name: string
  type: "CHECKING" | "SAVINGS" | "CREDIT_CARD" | "INVESTMENT"
  balance: number
  currency: string
  color: string | null
  include_in_dashboard: boolean
  is_active: boolean
  created_at: string
}

export interface Subcategory {
  id: string
  category_id: string
  name: string
  is_system: boolean
  is_active: boolean
}

export interface Category {
  id: string
  name: string
  type?: "INCOME" | "EXPENSE"
  icon?: string | null
  color?: string | null
  is_system: boolean
  is_active: boolean
  created_at: string
  spending: number
  subcategories?: Subcategory[]
}

export interface Transaction {
  id: string
  account_id: string
  category_id: string | null
  subcategory_id: string | null
  counterparty_id?: string | null
  counterparty_account_id?: string | null
  provider_id?: string | null
  bank_id?: string | null
  description: string
  original_description: string | null
  amount: number
  balance: number | null
  type: "INCOME" | "EXPENSE" | "SAVINGS" | "TRANSFER"
  status: string
  transaction_date: string
  due_date: string | null
  payment_date: string | null
  is_recurring: boolean
  is_internal: boolean
  external_id: string | null
  fingerprint: string | null
  import_id: string | null
  notes: string | null
  created_at: string
  account_name: string | null
  category_name: string | null
  subcategory_name: string | null
  counterparty_name: string | null
  provider_name: string | null
  bank_name: string | null
}

export interface TransactionFilterOptions {
  banks: { id: string; name: string }[]
  providers: { id: string; name: string; provider_type: string }[]
  counterparties: { id: string; name: string; count: number }[]
}

export interface SavingsBucket {
  id: string
  name: string
  description: string | null
  current_value: number
  invested_value: number
  type: string
  is_active: boolean
}

export interface SavingsOverview {
  summary: {
    tracked_balance: number
    tracked_principal: number
    statement_savings_volume: number
    total_savings_txns: number
  }
  products: {
    product: string
    tx_count: number
    total_volume: number
    last_activity: string | null
  }[]
  monthly_trend: {
    year: number
    month: number
    volume: number
    count: number
  }[]
  buckets: SavingsBucket[]
  recent_transactions: {
    id: string
    description: string
    amount: number
    type: string
    subcategory_name: string | null
    transaction_date: string
    balance: number | null
  }[]
}

export interface SubcategoryBreakdownItem {
  id: string | null
  name: string
  total: number
  count: number
}

export interface CategoryBreakdownItem {
  id: string | null
  name: string
  total: number
  count: number
  percentage: number
  subcategories: SubcategoryBreakdownItem[]
}

export interface DashboardSummary {
  total_balance: number
  monthly_income: number
  monthly_expense: number
  balance_diff: number
  investment_balance: number
  savings_balance: number
  external_income: number
  external_expense: number
  internal_transfers: number
  total_transactions: number
  uncategorized_count: number
  active_accounts_count: number
  earliest_date: string | null
  latest_date: string | null
  active_month: number | null
  active_year: number | null
  recent_transactions: Transaction[]
  expenses_by_category: { name: string; total: string }[]
}

export interface MonthlyHistoryPoint {
  day:number
  month: number
  year: number
  income: number
  expense: number
  open_balance: number
  close_balance: number
}

export interface InvestmentHistory {
  id: string
  investment_id: string
  value: number
  date: string
}

export interface InvestmentFlow {
  month: number
  year: number
  applied: number
  redeemed: number
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  per_page: number
}

export interface TrendPoint {
  label: string;
  Income: number;
  Expenses: number;
}

export type GetDateRange = {
  startDate: string;
  endDate: string;
};

export type DateDifference = {
  years: number;
  months: number;
  days: number;
};

export type CategoryType = "INCOME" | "EXPENSE" | "OTHER";

export type DrilldownLevel = "years" | "months" | "days";

export interface DrilldownPath {
  level: DrilldownLevel;
  year: number | null;
  /** 1-12 */
  month: number | null;
}

export interface DrilldownBar {
  key: string;
  label: string;
  year: number;
  month: number | null;
  income: number;
  expenses: number;
}