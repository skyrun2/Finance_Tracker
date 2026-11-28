// components/dashboard/dashboard-charts-section.tsx
import type { ComponentProps } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { CategoryDonutChart } from "@/components/shared/category-donut-chart";
import { ChartTooltip } from "@/components/shared/chart-tooltip";
import { TrendPoint } from "@/types";


interface DashboardChartsSectionProps {
  trendData: TrendPoint[];
  categoryDonutData: ComponentProps<typeof CategoryDonutChart>["data"];
  periodSubtitle: string;
  isLoading?: boolean;
  /** When false, hides monetary values on the Y axis (privacy toggle) */
  visible?: boolean;
  /** Currency symbol */
  naira?: string;
}

const compactFormatter = new Intl.NumberFormat("en-NG", {
  notation: "compact",
});

export function DashboardChartsSection({
  trendData,
  categoryDonutData,
  periodSubtitle,
  isLoading = false,
  visible = true,
  naira = "₦",
}: DashboardChartsSectionProps) {

  
  
  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Income vs Expenses */}
      <div className="lg:col-span-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Income vs Expenses
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Daily cashflow · {periodSubtitle}
            </p>
          </div>
          <Link
            href="/income-expenses"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] hover:underline"
          >
            More <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {trendData.length === 0 ? (
          <div className="h-72 flex items-center justify-center text-sm text-[var(--text-tertiary)]">
            {isLoading
              ? "Loading 30-day cashflow..."
              : "No cashflow activity in this 30-day window"}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={290}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EA580C" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#EA580C" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border-hairline)"
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
                minTickGap={24}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
                tickFormatter={(v) =>
                  visible
                    ? `${naira}${compactFormatter.format(Number(v))}`
                    : ""
                }
              />
              <Tooltip content={<ChartTooltip />} />
              <Area
                type="monotone"
                dataKey="Income"
                stroke="#059669"
                strokeWidth={2}
                fill="url(#incomeGrad)"
              />
              <Area
                type="monotone"
                dataKey="Expenses"
                stroke="#EA580C"
                strokeWidth={2}
                fill="url(#expenseGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Activity by Category */}
      <div className="lg:col-span-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Activity by Category
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              By transaction count · {periodSubtitle}
            </p>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] hover:underline"
          >
            More <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <CategoryDonutChart
          data={categoryDonutData}
          totalLabel="30d Activity"
          emptyMessage="No categorized transactions in this 30-day window"
        />
      </div>
    </div>
  );
}