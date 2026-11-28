import { CategorySummaryCards } from "@/app/categories/components/category-summary-cards";

import { PageHeader } from "@/components/shared/page-header";


interface CategoriesOverviewProps {
  totalCategories: number;
  totalSubcategories: number;
  mostUsedCategory?: { name: string; transactionCount: number } | null;
  uncategorizedCount: number;
}

export function CategoriesOverview({
    totalCategories,
    totalSubcategories,
    mostUsedCategory,
    uncategorizedCount,
    
}: CategoriesOverviewProps) {
  return (
    <section className="space-y-6">
      <PageHeader
        title="Categories"
        description="Organize and explore how your financial activity is classified."
      />
      

      <CategorySummaryCards
        totalCategories={totalCategories}
        totalSubcategories={totalSubcategories}
        mostUsedCategory={mostUsedCategory?.name ?? "—"}
        mostUsedCount={mostUsedCategory?.transactionCount ?? 0}
        uncategorizedCount={uncategorizedCount}
      />
    </section>
  );
}