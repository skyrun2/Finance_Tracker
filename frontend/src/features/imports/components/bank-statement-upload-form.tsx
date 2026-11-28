"use client"

import { useState } from "react"
import { Loader2, Upload } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useAccounts } from "@/hooks/use-accounts"
import { useBankStatementUpload } from "@/hooks/use-imports"

export function BankStatementUploadForm() {
  const [selectedAccount, setSelectedAccount] = useState("")
  const [file, setFile] = useState<File | null>(null)

  const { data: accounts } = useAccounts()
  const uploadMutation = useBankStatementUpload({
    onSuccess: () => setFile(null),
  })

  const bankAccounts =
    accounts?.filter((a) => a.type === "CHECKING" || a.type === "SAVINGS") ?? []

  function handleUpload(e: React.FormEvent) {
    e.preventDefault()
    if (!file) {
      toast.error("Please select a file")
      return
    }
    if (!selectedAccount) {
      toast.error("Please select an account")
      return
    }

    const formData = new FormData()
    formData.append("file", file)
    formData.append("account_id", selectedAccount)
    uploadMutation.mutate(formData)
  }

  return (
    <form onSubmit={handleUpload} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="text-sm font-medium mb-1 block">Account</label>
          <Select
            value={selectedAccount}
            onValueChange={(v) => setSelectedAccount(v || "")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select account" />
            </SelectTrigger>
            <SelectContent>
              {bankAccounts.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name}
                </SelectItem>
              ))}
              {bankAccounts.length === 0 && (
                <SelectItem value="_none" disabled>
                  No checking accounts
                </SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>
        <div className="md:col-span-2">
          <label className="text-sm font-medium mb-1 block">
            File (CSV or XLSX)
          </label>
          <input
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:opacity-90"
          />
        </div>
      </div>
      <Button
        type="submit"
        disabled={!file || uploadMutation.isPending || !selectedAccount}
      >
        {uploadMutation.isPending ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Importing...
          </>
        ) : (
          <>
            <Upload className="h-4 w-4 mr-2" /> Import
          </>
        )}
      </Button>
    </form>
  )
}