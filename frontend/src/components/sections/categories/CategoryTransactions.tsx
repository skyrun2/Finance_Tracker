import { DataColumn, DataTable } from "@/components/shared/data-table";
import { Subcategory, Transaction } from "@/types";


/* ---------- Transactions table with subcategory filter ---------- */

// Replace with your real column type if DataTable exports one


interface CategoryTransactionsProps<T extends { id: string }> {
  subcategories?: Subcategory[]|undefined;
  selectedSubcategoryId: string | null;
  onSelectSubcategory: (subId: string | null) => void;
  columns: DataColumn<Transaction>[];
  rows: Transaction[];
  total: number;
  page: number;
  perPage: number;
  onPageChange: (page: number) => void;
  onRowClick?: ( selectedTxn: Transaction|null) => void;
  isLoading?: boolean;
}

export function CategoryTransactions<T extends { id: string }>({
  subcategories,
  selectedSubcategoryId,
  onSelectSubcategory,
  columns,
  rows,
  total,
  page,
  perPage,
  onPageChange,
  onRowClick,
  isLoading,
}: CategoryTransactionsProps<T>) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Transactions
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Inspect individual transactions within this category
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="subcategory-filter"
            className="text-xs font-medium text-[var(--text-secondary)]"
          >
            Subcategory:
          </label>
          <select
            id="subcategory-filter"
            value={selectedSubcategoryId ?? ""}
            onChange={(e) => onSelectSubcategory(e.target.value || null)}
            className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
          >
            <option value="">All Subcategories</option>
            {(subcategories ?? []).map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(t) => t.id}
        isLoading={isLoading}
        emptyMessage="No transactions match the selected period and subcategory."
        page={page}
        perPage={perPage}
        total={total}
        onPageChange={onPageChange}
        onRowClick={onRowClick}
      />
    </section>
  );
}