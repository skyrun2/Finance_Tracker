"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  createAccount,
  deleteAccountWithTransactions,
  deleteAllAccountsWithTransactions,
  fetchAccounts,
} from "@/features/accounts/services/account-service"

export function useAccounts() {
  return useQuery({
    queryKey: ["accounts"],
    queryFn: fetchAccounts,
  })
}

interface UseCreateAccountOptions {
  onSuccess?: () => void
}

export function useCreateAccount({ onSuccess }: UseCreateAccountOptions = {}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createAccount,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard"] })
      toast.success("Account created")
      onSuccess?.()
    },
  })
}

interface UseDeleteAccountOptions {
  onSuccess?: () => void
}

export function useDeleteAccount({ onSuccess }: UseDeleteAccountOptions = {}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteAccountWithTransactions,
    onSuccess: () => {
      // Transactions changed too, so every cached view is stale
      queryClient.invalidateQueries()
      toast.success("Account and its transactions deleted")
      onSuccess?.()
    },
    onError: () => {
      toast.error("Could not delete the account. Please try again.")
    },
  })
}

export function useDeleteAllAccounts({ onSuccess }: UseDeleteAccountOptions = {}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteAllAccountsWithTransactions,
    onSuccess: () => {
      queryClient.invalidateQueries()
      toast.success("All accounts and transactions deleted")
      onSuccess?.()
    },
    onError: () => {
      toast.error("Could not delete all accounts. Please try again.")
    },
  })
}