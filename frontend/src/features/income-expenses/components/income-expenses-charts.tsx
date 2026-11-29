import type { CategoryBreakdownItem, MonthlyHistoryPoint } from "@/types"
import { DrilldownIncomeExpensesChart } from "./drilldown-income-expenses-chart"
import { formatCurrency } from "@/utils/format-utils"

interface IncomeExpensesChartsProps {
  flowPoints: MonthlyHistoryPoint[]
  expenseBreakdown?: CategoryBreakdownItem[] | null
  currencySymbol: string
  isValuesVisible: boolean
  /** Masks monetary values (privacy toggle) */
  mask: (value: string) => string
}

interface CardProps {
  children: React.ReactNode
  className?: string
}

function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`rounded-xl bg-card border border-border p-5 ${className}`}
    >
      {children}
    </div>
  )
}

function ExpenseCategoryShare({
  expenseBreakdown,
  mask,
}: Pick<IncomeExpensesChartsProps, "expenseBreakdown" | "mask">) {
  return (
    <Card className="space-y-4">
      <h2 className="text-base font-semibold text-foreground">
        Expense Category Share (Active Cycle)
      </h2>
      <div className="space-y-3">
        {(expenseBreakdown ?? []).map((category) => (
          <div key={category.id ?? category.name} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">
                {category.name}{" "}
                <span className="text-xs text-tertiary-foreground">
                  ({category.count} txns · {category.percentage}%)
                </span>
              </span>
              <span className="font-semibold tabular-nums text-foreground">
                {mask(formatCurrency(Number(category.total)))}
              </span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-expense"
                style={{ width: `${Math.min(100, category.percentage)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}

export function IncomeExpensesCharts({
  flowPoints,
  expenseBreakdown,
  currencySymbol,
  isValuesVisible,
  mask,
}: IncomeExpensesChartsProps) {
  return (
    <section className="space-y-4">
      <DrilldownIncomeExpensesChart
        flowPoints={flowPoints}
        isValuesVisible={isValuesVisible}
        currencySymbol={currencySymbol}
      />
      <ExpenseCategoryShare expenseBreakdown={expenseBreakdown} mask={mask} />
    </section>
  )
}