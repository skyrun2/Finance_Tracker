"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ACCOUNT_TYPES } from "@/constants/app-constants"
import { useCreateAccount } from "@/hooks/use-accounts"
import type { NewAccountFormValues } from "../types/account-types"

const INITIAL_FORM_VALUES: NewAccountFormValues = {
  name: "",
  type: "CHECKING",
  balance: "",
  color: "#3b82f6",
}

interface AccountFormDialogProps {
  trigger?: React.ReactElement
  triggerLabel?: string
}

export function AccountFormDialog({
  trigger,
  triggerLabel = "New Account",
}: AccountFormDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [form, setForm] = useState<NewAccountFormValues>(INITIAL_FORM_VALUES)

  const createMutation = useCreateAccount({
    onSuccess: () => {
      setIsOpen(false)
      setForm(INITIAL_FORM_VALUES)
    },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    createMutation.mutate({
      ...form,
      balance: parseFloat(form.balance) || 0,
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        render={
          trigger ?? (
            <Button>
              <Plus className="h-4 w-4 mr-2" /> {triggerLabel}
            </Button>
          )
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Account</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Name</label>
            <Input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-medium">Type</label>
            <Select
              value={form.type}
              onValueChange={(v) => setForm({ ...form, type: v || "CHECKING" })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ACCOUNT_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium">Initial Balance</label>
            <Input
              type="number"
              step="0.01"
              value={form.balance}
              onChange={(e) => setForm({ ...form, balance: e.target.value })}
            />
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? "Saving..." : "Save"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}