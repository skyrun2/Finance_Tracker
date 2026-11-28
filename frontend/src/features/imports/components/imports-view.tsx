"use client"

import { useState } from "react"
import { Landmark } from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useImportDetail, useImports } from "@/hooks/use-imports"
import type { ImportDetail } from "../types/import-types"
import { BankStatementUploadForm } from "./bank-statement-upload-form"
import { ImportDetailDialog } from "./import-detail-dialog"
import { ImportHistoryTable } from "./import-history-table"

export function ImportsView() {
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [selectedImport, setSelectedImport] = useState<ImportDetail | null>(
    null
  )

  const { data: importsData, isLoading } = useImports()
  const viewDetailMutation = useImportDetail({
    onSuccess: (detail) => {
      setSelectedImport(detail)
      setIsDetailOpen(true)
    },
  })

  const imports = importsData?.data ?? []

  return (
    <div>
      <PageHeader
        title="Import"
        description="Import bank statements and credit card bills"
      />

      <Card className="mb-8">
        <CardContent className="pt-6">
          {/* Credit card CSV and PDF tabs are disabled: those imports are currently down */}
          <Tabs defaultValue="bank">
            <TabsList className="mb-4">
              <TabsTrigger value="bank">
                <Landmark className="h-4 w-4 mr-2" /> Bank Statement
              </TabsTrigger>
            </TabsList>

            <TabsContent value="bank">
              <BankStatementUploadForm />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <ImportHistoryTable
        imports={imports}
        total={importsData?.total ?? 0}
        isLoading={isLoading}
        onViewDetail={(importId) => viewDetailMutation.mutate(importId)}
      />

      <ImportDetailDialog
        isOpen={isDetailOpen}
        onOpenChange={setIsDetailOpen}
        importDetail={selectedImport}
      />
    </div>
  )
}