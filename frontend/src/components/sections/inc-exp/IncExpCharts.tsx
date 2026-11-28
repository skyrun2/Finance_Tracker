import { ChartTooltip } from "@/components/shared/chart-tooltip";
import { formatCurrency, naira } from "@/lib/constants";
import { CategoryBreakdownItem, TrendPoint } from "@/types";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";


interface IncExpChartsProps {
  chartData: TrendPoint[];
  expenseBreakdown?: CategoryBreakdownItem[] | null;
  naira: string;
  visible: boolean;
  mask: (value: string) => string;
}
function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] p-5 ${className}`}
    >
      {children}
    </div>
  );
}

function MonthlyIncomeExpensesChart({
  chartData,
  visible,
  naira
}: Pick<IncExpChartsProps, "chartData" | "visible"|"naira">) {
  const tickStyle = { fontSize: 12, fill: "var(--text-secondary)" };
  const compact = new Intl.NumberFormat("en-NG", { notation: "compact" });
  
  
  return (
    <Card>
      <h2 className="text-base font-semibold text-[var(--text-primary)] mb-1">
        Monthly Income vs. Expenses
      </h2>
      <p className="text-xs text-[var(--text-secondary)] mb-4">
        Strictly excludes self-transfers and same-account internal movements
      </p>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" />
          <XAxis dataKey="label" tick={tickStyle} />
          <YAxis
            tick={tickStyle}
            tickFormatter={(v) =>
              visible ? `${naira}${compact.format(Number(v))}` : ""
            }
          />
          <Tooltip content={<ChartTooltip />} />
          <Legend />
          <Bar dataKey="Income" fill="#059669" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Expenses" fill="#EA580C" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

function ExpenseCategoryShare({
  expenseBreakdown,
  mask,
}: Pick<IncExpChartsProps, "expenseBreakdown" | "mask">) {
  return (
    <Card className="space-y-4">
      <h2 className="text-base font-semibold text-[var(--text-primary)]">
        Expense Category Share (Active Cycle)
      </h2>
      <div className="space-y-3">
        {(expenseBreakdown ?? []).map((category) => (
          <div key={category.id ?? category.name} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-[var(--text-primary)]">
                {category.name}{" "}
                <span className="text-xs text-[var(--text-tertiary)]">
                  ({category.count} txns · {category.percentage}%)
                </span>
              </span>
              <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                {mask(formatCurrency(Number(category.total)))}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#EA580C]"
                style={{ width: `${Math.min(100, category.percentage)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function IncExpCharts({
  chartData,
  expenseBreakdown,
  visible,
  mask,
}: IncExpChartsProps) {
  return (
    <section className="space-y-4">
      <MonthlyIncomeExpensesChart chartData={chartData} visible={visible} naira={naira} />
      <ExpenseCategoryShare expenseBreakdown={expenseBreakdown} mask={mask} />
    </section>
  );
}