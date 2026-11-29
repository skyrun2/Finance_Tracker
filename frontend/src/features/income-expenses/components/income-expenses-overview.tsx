import { DateRangePicker, DateRangeValue } from "@/components/shared/date-range-picker";
import { PageHeader } from "@/components/shared/page-header";
import { SummaryCard } from "@/components/shared/summary-card";
import { ArrowDownLeft, ArrowUpRight, Scale, Repeat } from "lucide-react";


// Replace with your actual range type (e.g. DateRange from react-day-picker)


interface IncomeExpensesOverviewProps {
  range: DateRangeValue;
  onRangeChange: (range: DateRangeValue) => void;
  income: number;
  expense: number;
  internalTransfers?: number;
}

export function IncomeExpensesOverview({
  range,
  onRangeChange,
  income,
  expense,
  internalTransfers = 0,
}: IncomeExpensesOverviewProps) {
  const net = income - expense;

  return (
    <section className="space-y-6">
      <PageHeader
        title="Income & Expenses"
        description="External cash inflows, outflows, and net savings velocity"
      >
        <DateRangePicker value={range} onChange={onRangeChange} />
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SummaryCard
          index={0}
          title="Normal Income"
          amount={income}
          subtitle="External credits only"
          icon={ArrowDownLeft}
          tone="income"
        />
        <SummaryCard
          index={1}
          title="Normal Expenses"
          amount={expense}
          subtitle="External debits only"
          icon={ArrowUpRight}
          tone="expense"
        />
        <SummaryCard
          index={2}
          title="Net Cashflow"
          amount={net}
          subtitle="Income minus expenses"
          icon={Scale}
          tone={net >= 0 ? "income" : "expense"}
        />
        
      </div>
    </section>
  );
}