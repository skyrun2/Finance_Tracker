import type { Metadata } from "next"
import { CategoryDetailView } from "@/features/categories"

interface CategoryDetailPageProps {
  params: Promise<{ categoryId: string }>
}

export async function generateMetadata({
  params,
}: CategoryDetailPageProps): Promise<Metadata> {
  const { categoryId } = await params
  const decodedId = decodeURIComponent(categoryId)
  return {
    title: `Category: ${decodedId}`,
    description: `Detailed transaction activity, subcategory distribution, and spending trends for category ${decodedId}.`,
    alternates: {
      canonical: `/categories/${encodeURIComponent(decodedId)}`,
    },
  }
}

export default async function CategoryDetailPage({
  params,
}: CategoryDetailPageProps) {
  const { categoryId } = await params
  return <CategoryDetailView categoryId={categoryId} />
}