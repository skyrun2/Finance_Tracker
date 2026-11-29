import seedData from "@/constants/demo-seed-data"
import type {
  Account,
  Category,
  CategoryBreakdownItem,
  DashboardSummary,
  MonthlyHistoryPoint,
  PaginatedResponse,
  Transaction,
  TransactionFilterOptions,
} from "@/types"
import type {
  ImportDetail,
  ImportListResponse,
} from "@/features/imports/types/import-types"

export const IS_DEMO_MODE =
  process.env.NEXT_PUBLIC_DEMO_MODE === "true" ||
  process.env.NEXT_PUBLIC_DEMO_MODE === "1"

interface DemoSeedDataShape {
  accounts: Account[]
  categories: Category[]
  banks: { id: string; name: string }[]
  providers: { id: string; name: string; provider_type: string }[]
  counterparties: {
    id: string
    name: string
    account_identifier: string | null
  }[]
  imports: Omit<ImportDetail, "transaction_count">[]
  transactions: Omit<
    Transaction,
    | "account_name"
    | "category_name"
    | "subcategory_name"
    | "counterparty_name"
    | "provider_name"
    | "bank_name"
  >[]
}

interface DemoState {
  accounts: Account[]
  transactions: Transaction[]
}

const rawSeed = seedData as unknown as DemoSeedDataShape

function buildInitialDemoState(): DemoState {
  const accountMap = new Map(rawSeed.accounts.map((a) => [a.id, a]))
  const categoryMap = new Map(rawSeed.categories.map((c) => [c.id, c]))
  const subcategoryMap = new Map<string, string>()
  for (const cat of rawSeed.categories) {
    for (const sub of cat.subcategories ?? []) {
      subcategoryMap.set(sub.id, sub.name)
    }
  }
  const counterpartyMap = new Map(
    rawSeed.counterparties.map((cp) => [cp.id, cp])
  )
  const providerMap = new Map(rawSeed.providers.map((p) => [p.id, p]))
  const bankMap = new Map(rawSeed.banks.map((b) => [b.id, b]))

  const accounts: Account[] = rawSeed.accounts.map((acc) => ({ ...acc }))

  const transactions: Transaction[] = rawSeed.transactions
    .map((tx) => {
      const bankId = (tx as { bank_id?: string | null }).bank_id ?? null
      return {
        ...tx,
        account_name: accountMap.get(tx.account_id)?.name ?? null,
        category_name: tx.category_id
          ? categoryMap.get(tx.category_id)?.name ?? null
          : null,
        subcategory_name: tx.subcategory_id
          ? subcategoryMap.get(tx.subcategory_id) ?? null
          : null,
        counterparty_name: tx.counterparty_id
          ? counterpartyMap.get(tx.counterparty_id)?.name ?? null
          : null,
        provider_name: tx.provider_id
          ? providerMap.get(tx.provider_id)?.name ?? null
          : null,
        bank_name: bankId ? bankMap.get(bankId)?.name ?? null : null,
      }
    })
    .sort((a, b) => b.transaction_date.localeCompare(a.transaction_date))

  return { accounts, transactions }
}

// Ephemeral in-memory demo store: mutations persist in-session and reset cleanly on page refresh
let demoState: DemoState | null = null

function getDemoState(): DemoState {
  if (!demoState) {
    demoState = buildInitialDemoState()
  }
  return demoState
}

function filterTransactionsByRange(
  transactions: Transaction[],
  startDate?: string | null,
  endDate?: string | null
): Transaction[] {
  return transactions.filter((t) => {
    const day = t.transaction_date.slice(0, 10)
    if (startDate && day < startDate) return false
    if (endDate && day > endDate) return false
    return true
  })
}

export function getDemoAccounts(): Account[] {
  return [...getDemoState().accounts]
}

export function createDemoAccount(payload: {
  name: string
  type: string
  balance?: number
  currency?: string
  color?: string | null
}): Account {
  const state = getDemoState()
  const accountType = (
    ["CHECKING", "SAVINGS", "CREDIT_CARD", "INVESTMENT"].includes(payload.type)
      ? payload.type
      : "CHECKING"
  ) as Account["type"]
  const newAccount: Account = {
    id: `demo-acct-${Date.now()}`,
    name: payload.name,
    type: accountType,
    balance: Number(payload.balance ?? 0),
    currency: payload.currency || "NGN",
    color: payload.color ?? "#059669",
    include_in_dashboard: true,
    is_active: true,
    created_at: new Date().toISOString(),
  }
  state.accounts = [...state.accounts, newAccount]
  return newAccount
}

export function deleteDemoAccount(accountId: string): void {
  const state = getDemoState()
  state.accounts = state.accounts.filter((a) => a.id !== accountId)
  state.transactions = state.transactions.filter(
    (t) => t.account_id !== accountId
  )
}

export function deleteAllDemoAccounts(): void {
  const state = getDemoState()
  state.accounts = []
  state.transactions = []
}

export function getDemoCategories(): Category[] {
  const { transactions } = getDemoState()
  const spendingByCategory = new Map<string, number>()

  for (const t of transactions) {
    if (t.type === "EXPENSE" && t.category_id && !t.is_internal) {
      spendingByCategory.set(
        t.category_id,
        (spendingByCategory.get(t.category_id) ?? 0) + Number(t.amount)
      )
    }
  }

  return rawSeed.categories.map((cat) => ({
    ...cat,
    spending: spendingByCategory.get(cat.id) ?? 0,
  }))
}

export function getDemoDashboardSummary(params?: {
  startDate?: string | null
  endDate?: string | null
  getAll?: boolean
}): DashboardSummary {
  const { accounts, transactions } = getDemoState()

  const sortedDates = transactions
    .map((t) => t.transaction_date.slice(0, 10))
    .sort()
  const earliestDate = sortedDates[0] ?? null
  const latestDate = sortedDates[sortedDates.length - 1] ?? null

  let scoped = transactions
  if (!params?.getAll && (params?.startDate || params?.endDate)) {
    scoped = filterTransactionsByRange(
      transactions,
      params.startDate,
      params.endDate
    )
  }

  let externalIncome = 0
  let externalExpense = 0
  let internalTransfers = 0
  let uncategorizedCount = 0
  const expenseByCategoryMap = new Map<string, number>()

  for (const t of scoped) {
    if (!t.category_id) uncategorizedCount += 1
    if (t.is_internal || t.type === "TRANSFER") {
      internalTransfers += Number(t.amount)
      continue
    }
    if (t.type === "INCOME") {
      externalIncome += Number(t.amount)
    } else if (t.type === "EXPENSE") {
      externalExpense += Number(t.amount)
      const catName = t.category_name || "Uncategorized"
      expenseByCategoryMap.set(
        catName,
        (expenseByCategoryMap.get(catName) ?? 0) + Number(t.amount)
      )
    }
  }

  const totalBalance = accounts
    .filter((a) => a.include_in_dashboard)
    .reduce((sum, a) => sum + Number(a.balance), 0)

  const latestParts = latestDate ? latestDate.split("-").map(Number) : null

  return {
    total_balance: totalBalance,
    monthly_income: externalIncome,
    monthly_expense: externalExpense,
    balance_diff: externalIncome - externalExpense,
    investment_balance: 2400000,
    savings_balance: 3300000,
    external_income: externalIncome,
    external_expense: externalExpense,
    internal_transfers: internalTransfers,
    total_transactions: scoped.length,
    uncategorized_count: uncategorizedCount,
    active_accounts_count: accounts.filter((a) => a.is_active).length,
    earliest_date: earliestDate,
    latest_date: latestDate,
    active_month: latestParts ? latestParts[1] : null,
    active_year: latestParts ? latestParts[0] : null,
    recent_transactions: scoped.slice(0, 12),
    expenses_by_category: Array.from(expenseByCategoryMap.entries()).map(
      ([name, total]) => ({
        name,
        total: total.toFixed(2),
      })
    ),
  }
}

export function getDemoTransactionsPage(params: {
  page?: number
  perPage?: number
  startDate?: string | null
  endDate?: string | null
  categoryId?: string | null
  counterpartyId?: string | null
}): PaginatedResponse<Transaction> {
  const { transactions } = getDemoState()
  const page = Math.max(1, params.page ?? 1)
  const perPage = Math.max(1, params.perPage ?? 25)

  let filtered = filterTransactionsByRange(
    transactions,
    params.startDate,
    params.endDate
  )

  if (params.categoryId) {
    filtered = filtered.filter((t) => t.category_id === params.categoryId)
  }

  if (params.counterpartyId) {
    const decoded = decodeURIComponent(params.counterpartyId).toLowerCase()
    filtered = filtered.filter(
      (t) =>
        t.counterparty_id?.toLowerCase() === decoded ||
        t.counterparty_name?.toLowerCase() === decoded ||
        t.counterparty_name?.toLowerCase().replace(/\s+/g, "-") === decoded
    )
  }

  const start = (page - 1) * perPage
  return {
    data: filtered.slice(start, start + perPage),
    total: filtered.length,
    page,
    per_page: perPage,
  }
}

export function getDemoExternalFlow(params?: {
  startDate?: string | null
  endDate?: string | null
}): MonthlyHistoryPoint[] {
  const { transactions } = getDemoState()
  const scoped = filterTransactionsByRange(
    transactions,
    params?.startDate,
    params?.endDate
  )

  const byDay = new Map<string, MonthlyHistoryPoint>()
  for (const t of scoped) {
    if (t.is_internal || t.type === "TRANSFER") continue
    const dayStr = t.transaction_date.slice(0, 10)
    const [year, month, day] = dayStr.split("-").map(Number)
    const existing = byDay.get(dayStr) ?? {
      day,
      month,
      year,
      income: 0,
      expense: 0,
      open_balance: 0,
      close_balance: 0,
    }
    if (t.type === "INCOME") existing.income += Number(t.amount)
    if (t.type === "EXPENSE") existing.expense += Number(t.amount)
    byDay.set(dayStr, existing)
  }

  return Array.from(byDay.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, point]) => point)
}

export function getDemoExpenseCategoryBreakdown(params?: {
  startDate?: string | null
  endDate?: string | null
}): CategoryBreakdownItem[] {
  const { transactions } = getDemoState()
  const scoped = filterTransactionsByRange(
    transactions,
    params?.startDate,
    params?.endDate
  ).filter((t) => t.type === "EXPENSE" && !t.is_internal)

  const grandTotal = scoped.reduce((sum, t) => sum + Number(t.amount), 0)
  const catMap = new Map<
    string,
    {
      id: string | null
      name: string
      total: number
      count: number
      subs: Map<string, { id: string | null; name: string; total: number; count: number }>
    }
  >()

  for (const t of scoped) {
    const key = t.category_id ?? "__uncategorized__"
    const cat = catMap.get(key) ?? {
      id: t.category_id,
      name: t.category_name || "Uncategorized",
      total: 0,
      count: 0,
      subs: new Map(),
    }
    cat.total += Number(t.amount)
    cat.count += 1

    const subKey = t.subcategory_id ?? "__general__"
    const sub = cat.subs.get(subKey) ?? {
      id: t.subcategory_id,
      name: t.subcategory_name || "General",
      total: 0,
      count: 0,
    }
    sub.total += Number(t.amount)
    sub.count += 1
    cat.subs.set(subKey, sub)

    catMap.set(key, cat)
  }

  return Array.from(catMap.values())
    .sort((a, b) => b.total - a.total)
    .map((cat) => ({
      id: cat.id,
      name: cat.name,
      total: cat.total,
      count: cat.count,
      percentage: grandTotal > 0 ? (cat.total / grandTotal) * 100 : 0,
      subcategories: Array.from(cat.subs.values()).sort(
        (a, b) => b.total - a.total
      ),
    }))
}

export function getDemoTransactionFilterOptions(): TransactionFilterOptions {
  const { transactions } = getDemoState()
  const cpCounts = new Map<string, number>()

  for (const t of transactions) {
    if (t.counterparty_id) {
      cpCounts.set(t.counterparty_id, (cpCounts.get(t.counterparty_id) ?? 0) + 1)
    }
  }

  return {
    banks: rawSeed.banks,
    providers: rawSeed.providers,
    counterparties: rawSeed.counterparties.map((cp) => ({
      id: cp.id,
      name: cp.name,
      count: cpCounts.get(cp.id) ?? 0,
    })),
  }
}

export function getDemoImports(): ImportListResponse {
  const { transactions } = getDemoState()
  const records = rawSeed.imports.map((imp) => ({
    ...imp,
    transaction_count: transactions.filter((t) => t.import_id === imp.id)
      .length,
  }))
  return {
    data: records,
    total: records.length,
  }
}

export function getDemoImportDetail(importId: string): ImportDetail {
  const { transactions } = getDemoState()
  const found =
    rawSeed.imports.find((imp) => imp.id === importId) ?? rawSeed.imports[0]
  return {
    ...found,
    transaction_count: transactions.filter((t) => t.import_id === found.id)
      .length,
  }
}