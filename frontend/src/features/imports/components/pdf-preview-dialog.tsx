import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { PdfPreviewItem, PdfPreviewResponse } from "../types/import-types"

// Not mounted yet: credit card PDF imports are currently disabled in the UI.
// Kept so the preview flow can be re-enabled without rewriting it.

function formatItemLabel(item: PdfPreviewItem) {
  if (item.is_reversal) return "Reversal"
  if (item.is_fee) return "Fee"
  if (item.is_payment) return "Payment"
  return "Purchase"
}

function formatInstallment(item: PdfPreviewItem) {
  if (item.installment_number && item.total_installments) {
    return `${item.installment_number}/${item.total_installments}`
  }
  return "-"
}

interface PdfPreviewDialogProps {
  preview: PdfPreviewResponse | null
  isOpen: boolean
  isConfirming: boolean
  onOpenChange: (isOpen: boolean) => void
  onCancel: () => void
  onConfirm: () => void
}

export function PdfPreviewDialog({
  preview,
  isOpen,
  isConfirming,
  onOpenChange,
  onCancel,
  onConfirm,
}: PdfPreviewDialogProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!isConfirming) onOpenChange(open)
      }}
    >
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Bill Preview</DialogTitle>
        </DialogHeader>

        {preview && (
          <div className="flex-1 overflow-y-auto space-y-4 min-h-0">
            <div className="flex flex-wrap gap-4 text-sm bg-muted/30 rounded-lg p-4">
              <div>
                <p className="text-muted-foreground text-xs">Bank</p>
                <p className="font-medium">{preview.preview.bank}</p>
              </div>
              {preview.preview.card_last_four && (
                <div>
                  <p className="text-muted-foreground text-xs">Card Ending In</p>
                  <p className="font-medium">{preview.preview.card_last_four}</p>
                </div>
              )}
              {preview.preview.closing_date && (
                <div>
                  <p className="text-muted-foreground text-xs">Closing Date</p>
                  <p className="font-medium">{preview.preview.closing_date}</p>
                </div>
              )}
              {preview.preview.due_date && (
                <div>
                  <p className="text-muted-foreground text-xs">Due Date</p>
                  <p className="font-medium">{preview.preview.due_date}</p>
                </div>
              )}
              {preview.preview.total_amount && (
                <div>
                  <p className="text-muted-foreground text-xs">Total</p>
                  <p className="font-medium">${preview.preview.total_amount}</p>
                </div>
              )}
              <div>
                <p className="text-muted-foreground text-xs">Items</p>
                <p className="font-medium">{preview.preview.items_count}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Sum</p>
                <p className="font-medium">${preview.preview.items_sum}</p>
              </div>
            </div>

            {preview.preview.warnings.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
                {preview.preview.warnings.map((warning, i) => (
                  <p key={i} className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{warning}</span>
                  </p>
                ))}
              </div>
            )}

            <div className="max-h-64 overflow-y-auto border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Installment</TableHead>
                    <TableHead>Type</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {preview.preview.items.map((item, i) => (
                    <TableRow key={i}>
                      <TableCell className="whitespace-nowrap">
                        {item.transaction_date}
                      </TableCell>
                      <TableCell className="max-w-60 truncate">
                        {item.description}
                      </TableCell>
                      <TableCell className="font-mono text-right">
                        ${item.amount}
                      </TableCell>
                      <TableCell>{formatInstallment(item)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            item.is_reversal
                              ? "secondary"
                              : item.is_fee
                              ? "outline"
                              : "default"
                          }
                        >
                          {formatItemLabel(item)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        <DialogFooter className="mt-4 pt-4 border-t gap-2">
          <Button variant="outline" onClick={onCancel} disabled={isConfirming}>
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={isConfirming}>
            {isConfirming ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Importing...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2" /> Confirm Import
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}