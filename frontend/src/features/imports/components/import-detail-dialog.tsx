import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { IMPORT_STATUS_CONFIG } from "@/constants/import-constants"
import { formatDateTime } from "@/utils/format-utils"
import type { ImportDetail } from "../types/import-types"

interface ImportDetailDialogProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  importDetail: ImportDetail | null
}

export function ImportDetailDialog({
  isOpen,
  onOpenChange,
  importDetail,
}: ImportDetailDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Import Details</DialogTitle>
        </DialogHeader>
        {importDetail ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground">File</p>
                <p className="font-medium">
                  {importDetail.original_filename || importDetail.filename}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Type</p>
                <p className="font-medium">
                  {importDetail.file_type.toUpperCase()}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Status</p>
                <Badge
                  variant={
                    IMPORT_STATUS_CONFIG[importDetail.status]?.variant ||
                    "outline"
                  }
                >
                  {IMPORT_STATUS_CONFIG[importDetail.status]?.label ||
                    importDetail.status}
                </Badge>
              </div>
              <div>
                <p className="text-muted-foreground">Transactions</p>
                <p className="font-medium">{importDetail.transaction_count}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Processed Rows</p>
                <p className="font-medium">
                  {importDetail.processed_rows}/{importDetail.total_rows}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Errors</p>
                <p className="font-medium">{importDetail.error_rows}</p>
              </div>
            </div>
            {importDetail.summary && (
              <div>
                <p className="text-sm text-muted-foreground mb-1">Summary</p>
                <pre className="text-sm bg-muted rounded-lg p-3 whitespace-pre-wrap font-mono">
                  {importDetail.summary}
                </pre>
              </div>
            )}
            {importDetail.error_log && (
              <div>
                <p className="text-sm text-muted-foreground mb-1">Error Log</p>
                <pre className="text-sm bg-destructive/10 rounded-lg p-3 whitespace-pre-wrap font-mono text-destructive">
                  {JSON.stringify(importDetail.error_log, null, 2)}
                </pre>
              </div>
            )}
            <div className="text-xs text-muted-foreground">
              Created at: {formatDateTime(importDetail.created_at)}
              {importDetail.completed_at && (
                <> | Completed at: {formatDateTime(importDetail.completed_at)}</>
              )}
            </div>
          </div>
        ) : (
          <Skeleton className="h-40" />
        )}
      </DialogContent>
    </Dialog>
  )
}