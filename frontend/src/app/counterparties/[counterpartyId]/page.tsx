import type { Metadata } from "next"
import { CounterpartyDetailView } from "@/features/counterparties"

interface CounterpartyDetailPageProps {
  params: Promise<{ counterpartyId: string }>
}

export async function generateMetadata({
  params,
}: CounterpartyDetailPageProps): Promise<Metadata> {
  const { counterpartyId } = await params
  const decodedId = decodeURIComponent(counterpartyId)
  return {
    title: `Counterparty: ${decodedId}`,
    description: `Transaction history, account distribution, and activity timeline for counterparty ${decodedId}.`,
    alternates: {
      canonical: `/counterparties/${encodeURIComponent(decodedId)}`,
    },
  }
}

export default async function CounterpartyDetailPage({
  params,
}: CounterpartyDetailPageProps) {
  const { counterpartyId } = await params
  return <CounterpartyDetailView counterpartyId={counterpartyId} />
}