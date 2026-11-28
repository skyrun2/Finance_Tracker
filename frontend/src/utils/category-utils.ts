import type { CategoryType } from "@/types"

export function getCategoryColor(categoryType: CategoryType): string {
  switch (categoryType) {
    case "INCOME":
      return "#059669";
    case "EXPENSE":
      return "#EA580C";
    default:
      return "#0D9488";
  }
}

export function getCategoryType(type?: string | null): CategoryType {
  return type === "INCOME" || type === "EXPENSE" ? type : "OTHER";
}