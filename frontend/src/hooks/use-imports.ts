"use client"

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"
import {
  fetchImportDetail,
  fetchImports,
  uploadBankStatement,
} from "@/features/imports/services/import-service"
import type { ImportDetail } from "@/features/imports/types/import-types"

export function invalidateImportRelatedQueries(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: ["imports"] })
  queryClient.invalidateQueries({ queryKey: ["transactions"] })
  queryClient.invalidateQueries({ queryKey: ["dashboard"] })
}

export function useImports() {
  return useQuery({
    queryKey: ["imports"],
    queryFn: fetchImports,
  })
}

interface UseBankStatementUploadOptions {
  onSuccess?: () => void
}

export function useBankStatementUpload({
  onSuccess,
}: UseBankStatementUploadOptions = {}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: uploadBankStatement,
    onSuccess: () => {
      invalidateImportRelatedQueries(queryClient)
      toast.success("Statement imported successfully")
      onSuccess?.()
    },
    onError: (error: Error) => toast.error(error.message || "Error importing"),
  })
}

interface UseImportDetailOptions {
  onSuccess?: (detail: ImportDetail) => void
}

export function useImportDetail({ onSuccess }: UseImportDetailOptions = {}) {
  return useMutation({
    mutationFn: fetchImportDetail,
    onSuccess: (detail) => onSuccess?.(detail),
    onError: () => toast.error("Error loading details"),
  })
}