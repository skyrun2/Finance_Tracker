import type { Metadata } from "next"
import { CategoriesView } from "@/features/categories"

export const metadata: Metadata = {
  title: "Spending Categories",
  description:
    "Explore spending breakdowns across categories and subcategories to understand where your money goes.",
  alternates: {
    canonical: "/categories",
  },
}

export default function CategoriesPage() {
  return <CategoriesView />
}