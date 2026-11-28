"use client"

import { naira } from "@/constants/app-constants"; import { formatCurrency } from "@/utils/format-utils"
import { useVisibility } from "@/hooks/use-visibility"
import { DataTable, type DataColumn } from "@/components/shared/data-table"

export interface CounterpartyTableRecord {
  id: string
  name: string
  totalReceived: number
  totalTaken: number
  identifiers: string[]
}

interface CounterpartyTableProps {
  rows: CounterpartyTableRecord[]
  isLoading?: boolean
  page: number
  perPage: number
  total: number
  onPageChange: (page: number) => void
  onSelectRow: (row: CounterpartyTableRecord) => void
}

export function CounterpartyTable({
  rows,
  isLoading,
  page,
  perPage,
  total,
  onPageChange,
  onSelectRow,
}: CounterpartyTableProps) {
  const { visible } = useVisibility()
  const mask = (v: string) => (visible ? v : `${naira} ••••••`)

  const columns: DataColumn<CounterpartyTableRecord>[] = [
    {
      key: "name",
      header: "Name",
      render: (row) => (
        <span className="font-semibold text-foreground capitalize">
          {row.name}
        </span>
      ),
    },
    {
      key: "totalReceived",
      header: "Total Received",
      align: "right",
      render: (row) => (
        <span className="font-semibold tabular-nums text-income">
          {mask(formatCurrency(row.totalReceived))}
        </span>
      ),
    },
    {
      key: "totalTaken",
      header: "Total Taken",
      align: "right",
      render: (row) => (
        <span className="font-semibold tabular-nums text-expense">
          {mask(formatCurrency(row.totalTaken))}
        </span>
      ),
    },
  ]

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(r) => r.id}
      isLoading={isLoading}
      emptyMessage="No counterparties match your search."
      page={page}
      perPage={perPage}
      total={total}
      onPageChange={onPageChange}
      onRowClick={onSelectRow}
    />
  )
}