import type { Transaction, TrendPoint } from "@/types"
import type { CategoryDonutDatum } from "@/components/shared/category-donut-chart"
import { formatDate } from "./format-utils"
import { toDateKey, type RollingWindow } from "./date-utils"

export function isSameAccountSweep(t: Transaction): boolean {
  return (
    t.type === "SAVINGS" ||
    (t.is_internal && !t.counterparty_account_id && t.type !== "TRANSFER")
  )
}

export function isSelfTransfer(t: Transaction): boolean {
  return t.type === "TRANSFER" || (t.is_internal && !isSameAccountSweep(t))
}

export function isExternalIncome(t: Transaction): boolean {
  return t.type === "INCOME" && !t.is_internal
}

export function isExternalExpense(t: Transaction): boolean {
  return t.type === "EXPENSE" && !t.is_internal
}

export function isVisibleInRecentActivity(t: Transaction): boolean {
  return !isSameAccountSweep(t)
}

/**
 * Buckets income and expenses per day across the rolling window.
 * Every day in the window gets a point (zero-filled), and internal or
 * self-transfers are excluded.
 */
export function buildTrendData(
  transactions: readonly Transaction[],
  rollingWindow: RollingWindow
): TrendPoint[] {
  const byDay = new Map<string, { Income: number; Expenses: number }>();

  const cursor = new Date(`${rollingWindow.startDate}T00:00:00`);
  const end = new Date(`${rollingWindow.endDate}T00:00:00`);
  while (cursor <= end) {
    byDay.set(toDateKey(cursor), { Income: 0, Expenses: 0 });
    cursor.setDate(cursor.getDate() + 1);
  }

  for (const t of transactions) {
    if (t.is_internal || isSelfTransfer(t)) continue;

    const bucket = byDay.get(t.transaction_date.slice(0, 10));
    if (!bucket) continue;

    if (t.type === "INCOME") bucket.Income += Number(t.amount);
    else if (t.type === "EXPENSE") bucket.Expenses += Number(t.amount);
  }

  return Array.from(byDay.entries()).map(([dateKey, vals]) => ({
    label: formatDate(dateKey).slice(0, 6),
    Income: vals.Income,
    Expenses: vals.Expenses,
  }));
}

export function buildCategoryDonutData(
  transactions: readonly Transaction[]
): CategoryDonutDatum[] {
  const map = new Map<string, CategoryDonutDatum>();

  for (const t of transactions) {
    if (t.is_internal || isSelfTransfer(t)) continue;
    if (t.type !== "INCOME" && t.type !== "EXPENSE") continue;

    const name = t.category_name || "Uncategorized";
    const entry = map.get(name) ?? {
      name,
      count: 0,
      income: 0,
      expense: 0,
    };

    entry.count += 1;
    if (t.type === "INCOME") entry.income += Number(t.amount);
    else entry.expense += Number(t.amount);

    map.set(name, entry);
  }

  return Array.from(map.values()).sort((a, b) => b.count - a.count);
}


export function isTransactionMatchingSearch(
  t: Transaction,
  query: string
): boolean {
  if (!query) return true
  const fields = [
    t.description,
    t.original_description,
    t.counterparty_name,
    t.counterparty_account_id,
    t.bank_name,
    t.provider_name,
    t.category_name,
    t.subcategory_name,
    t.account_name,
    t.external_id,
  ]
  return fields.some((field) => field && field.toLowerCase().includes(query))
}


export function getCounterpartyAccountKey(t: Transaction): string {
  return (
    t.counterparty_account_id ||
    `${t.bank_name || t.provider_name || "Primary Account"}`
  )
}