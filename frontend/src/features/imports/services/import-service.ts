import { api } from "@/lib/api-client"
import type {
  ImportDetail,
  ImportListResponse,
  PdfConfirmResponse,
  PdfPreviewResponse,
} from "../types/import-types"

export function fetchImports() {
  return api.get<ImportListResponse>("/api/v1/imports")
}

export function fetchImportDetail(importId: string) {
  return api.get<ImportDetail>(`/api/v1/imports/${importId}`)
}

export function uploadBankStatement(formData: FormData) {
  return api.upload("/api/v1/imports/bank-statement", formData)
}

// Credit card endpoints are currently unused: those imports are disabled in the UI
export function uploadCreditCardStatement(formData: FormData) {
  return api.upload("/api/v1/imports/credit-card", formData)
}

export function previewCreditCardPdf(formData: FormData) {
  return api.upload<PdfPreviewResponse>(
    "/api/v1/imports/credit-card/pdf/preview",
    formData
  )
}

export function confirmCreditCardPdf(formData: FormData) {
  return api.upload<PdfConfirmResponse>(
    "/api/v1/imports/credit-card/pdf/confirm",
    formData
  )
}