import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { ChartTooltip } from "@/components/shared/chart-tooltip"
import type { CategoryBreakdownItem, TrendPoint } from "@/types"
import { formatCurrency } from "@/utils/format-utils"

interface IncomeExpensesChartsProps {
  chartData: TrendPoint[]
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

function MonthlyIncomeExpensesChart({
  chartData,
  isValuesVisible,
  currencySymbol,
}: Pick<
  IncomeExpensesChartsProps,
  "chartData" | "isValuesVisible" | "currencySymbol"
>) {
  const tickStyle = { fontSize: 12, fill: "var(--text-secondary)" }
  const compact = new Intl.NumberFormat("en-NG", { notation: "compact" })

  return (
    <Card>
      <h2 className="text-base font-semibold text-foreground mb-1">
        Monthly Income vs. Expenses
      </h2>
      <p className="text-xs text-muted-foreground mb-4">
        Strictly excludes self-transfers and same-account internal movements
      </p>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" />
          <XAxis dataKey="label" tick={tickStyle} />
          <YAxis
            tick={tickStyle}
            tickFormatter={(v) =>
              isValuesVisible
                ? `${currencySymbol}${compact.format(Number(v))}`
                : ""
            }
          />
          <Tooltip content={<ChartTooltip />} />
          <Legend />
          <Bar dataKey="Income" fill="#059669" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Expenses" fill="#EA580C" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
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
  chartData,
  expenseBreakdown,
  currencySymbol,
  isValuesVisible,
  mask,
}: IncomeExpensesChartsProps) {
  return (
    <section className="space-y-4">
      <MonthlyIncomeExpensesChart
        chartData={chartData}
        isValuesVisible={isValuesVisible}
        currencySymbol={currencySymbol}
      />
      <ExpenseCategoryShare expenseBreakdown={expenseBreakdown} mask={mask} />
    </section>
  )
}