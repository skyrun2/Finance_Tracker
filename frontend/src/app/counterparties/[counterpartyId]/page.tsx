import { CounterpartyDetailView } from "@/features/counterparties"

interface CounterpartyDetailPageProps {
  params: Promise<{ counterpartyId: string }>
}

export default async function CounterpartyDetailPage({
  params,
}: CounterpartyDetailPageProps) {
  const { counterpartyId } = await params
  return <CounterpartyDetailView counterpartyId={counterpartyId} />
}