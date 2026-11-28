import { CategoryDetailsHeader } from "@/app/categories/components/category-details-header";
import { CategoryFinancialSummary } from "@/app/categories/components/category-financial-summary";
import { DateRangePicker, type DateRangeValue } from "@/components/shared/date-range-picker";
import { Category, CategoryType, DashboardSummary } from "@/types";


// Replace with your actual range type


interface CategoryOverviewProps {
  category?: Category | null;
  categoryType: CategoryType;
  range: DateRangeValue;
  onRangeChange: (next:DateRangeValue)=>void;
  baseSummary: DashboardSummary|undefined
  periodLabel: string
  totalIn:number
  totalOut:number
}

export function CategoryOverview({
  category,
  categoryType,
  range,
  onRangeChange,
  baseSummary,
  periodLabel,
  totalIn,
  totalOut

}: CategoryOverviewProps) {
  const latestDate = baseSummary?.latest_date
  
  return (
    <section className="space-y-6">
      <CategoryDetailsHeader
        name={category?.name || "Category Details"}
        type={categoryType}
        color={category?.color}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <DateRangePicker
          value={range}
          onChange={onRangeChange}
          anchorDate={latestDate?.slice(0, 10)}
          layoutGroupId="category-details-date-pill"
        />
        <span className="text-xs font-medium text-[var(--text-secondary)]">
          Selected period:{" "}
          <span className="text-[var(--text-primary)]">{periodLabel}</span>
        </span>
      </div>
      {category?.name !== "Savings" &&
        <CategoryFinancialSummary
        totalIn={totalIn}
        totalOut={totalOut}
        categoryType={categoryType}
        periodLabel={periodLabel}
      />
      }
      
    </section>
  );
}