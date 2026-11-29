"use client"

import { useState } from "react"
import { Info, Landmark } from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SetupGatePrompt } from "@/components/shared/setup-gate-prompt"
import { IS_DEMO_MODE } from "@/lib/demo-mode"
import { useImportDetail, useImports } from "@/hooks/use-imports"
import { useOnboardingGuard } from "@/hooks/use-onboarding-guard"
import type { ImportDetail } from "../types/import-types"
import { BankStatementUploadForm } from "./bank-statement-upload-form"
import { DemoImportBlockedModal } from "./demo-import-blocked-modal"
import { ImportDetailDialog } from "./import-detail-dialog"
import { ImportHistoryTable } from "./import-history-table"

export function ImportsView() {
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [selectedImport, setSelectedImport] = useState<ImportDetail | null>(
    null
  )

  const { data: importsData, isLoading } = useImports()
  const { isLoading: isGuardLoading, hasAccounts } = useOnboardingGuard()
  const viewDetailMutation = useImportDetail({
    onSuccess: (detail) => {
      setSelectedImport(detail)
      setIsDetailOpen(true)
    },
  })

  const imports = importsData?.data ?? []

  return (
    <div>
      <DemoImportBlockedModal isOpen={IS_DEMO_MODE} />

      <PageHeader
        title="Import"
        description="Import bank statements and credit card bills"
      />

      {!IS_DEMO_MODE && (
        <div
          role="status"
          className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-accent/60 px-4 py-2.5 text-xs text-foreground"
        >
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/15 text-primary">
              <Info className="h-3.5 w-3.5" />
            </span>
            <p className="leading-relaxed">
              <span className="font-semibold text-foreground">
                OPay Statements Only
              </span>
              <span className="mx-1.5 text-muted-foreground">•</span>
              <span className="text-muted-foreground">
                Statement parsing is currently limited to OPay account exports
                (.xlsx). Support for additional banks and statement formats is
                planned.
              </span>
            </p>
          </div>
          <span className="rounded-full bg-card px-2.5 py-0.5 text-caption font-medium text-muted-foreground border border-border">
            Supported Parser
          </span>
        </div>
      )}

      {!isGuardLoading && !hasAccounts && (
        <div className="mb-6">
          <SetupGatePrompt requirement="account" isOpen variant="banner" />
        </div>
      )}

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