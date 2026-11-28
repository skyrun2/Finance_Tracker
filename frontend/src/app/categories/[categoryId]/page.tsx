import { CategoryDetailView } from "@/features/categories"

interface CategoryDetailPageProps {
  params: Promise<{ categoryId: string }>
}

export default async function CategoryDetailPage({
  params,
}: CategoryDetailPageProps) {
  const { categoryId } = await params
  return <CategoryDetailView categoryId={categoryId} />
}