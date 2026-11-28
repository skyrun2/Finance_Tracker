import { CheckCircle2, Eye, FileText } from "lucide-react"
import { EmptyState } from "@/components/shared/EmptyState"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { IMPORT_STATUS_CONFIG } from "@/constants/import-constants"
import { formatDateTime } from "@/utils/format-utils"
import type { ImportRecord } from "../types/import-types"

interface ImportHistoryTableProps {
  imports: ImportRecord[]
  total: number
  isLoading: boolean
  onViewDetail: (importId: string) => void
}

export function ImportHistoryTable({
  imports,
  total,
  isLoading,
  onViewDetail,
}: ImportHistoryTableProps) {
  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Import History</h2>
        {imports.length > 0 && (
          <Badge variant="outline">{total} record(s)</Badge>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : imports.length === 0 ? (
        <EmptyState message="No imports found" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>File</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Transactions</TableHead>
              <TableHead>Summary</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {imports.map((imp) => {
              const status =
                IMPORT_STATUS_CONFIG[imp.status] || IMPORT_STATUS_CONFIG.error
              return (
                <TableRow key={imp.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="truncate max-w-50">{imp.filename}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{imp.file_type.toUpperCase()}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </TableCell>
                  <TableCell>
                    <span className="font-medium">{imp.transaction_count}</span>
                    {imp.status === "completed" && imp.transaction_count > 0 && (
                      <CheckCircle2 className="h-4 w-4 text-green-500 inline ml-1" />
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground max-w-50 truncate">
                    {imp.summary || "-"}
                  </TableCell>
                  <TableCell className="text-muted-foreground whitespace-nowrap">
                    {formatDateTime(imp.created_at)}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onViewDetail(imp.id)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      )}
    </>
  )
}