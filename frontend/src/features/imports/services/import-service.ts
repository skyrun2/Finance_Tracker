import { api } from "@/lib/api-client"
import {
  IS_DEMO_MODE,
  getDemoImportDetail,
  getDemoImports,
} from "@/lib/demo-mode"
import type {
  ImportDetail,
  ImportListResponse,
  PdfConfirmResponse,
  PdfPreviewResponse,
} from "../types/import-types"

export function fetchImports() {
  if (IS_DEMO_MODE) return Promise.resolve(getDemoImports())
  return api.get<ImportListResponse>("/api/v1/imports")
}

export function fetchImportDetail(importId: string) {
  if (IS_DEMO_MODE) return Promise.resolve(getDemoImportDetail(importId))
  return api.get<ImportDetail>(`/api/v1/imports/${importId}`)
}

export function uploadBankStatement(formData: FormData) {
  if (IS_DEMO_MODE) {
    return Promise.reject(
      new Error("Statement imports are disabled in Demo Mode.")
    )
  }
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