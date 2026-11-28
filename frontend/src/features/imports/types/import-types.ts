export interface ImportRecord {
  id: string
  account_id: string
  filename: string
  file_type: string
  status: string
  total_rows: number
  processed_rows: number
  error_rows: number
  summary: string | null
  created_at: string
  completed_at: string | null
  transaction_count: number
}

export interface ImportDetail extends ImportRecord {
  error_log: Record<string, unknown> | null
  original_filename: string
}

export interface ImportListResponse {
  data: ImportRecord[]
  total: number
}

export interface PdfPreviewItem {
  transaction_date: string
  description: string
  amount: string
  installment_number: number | null
  total_installments: number | null
  is_fee: boolean
  is_payment: boolean
  is_reversal: boolean
  category_hint: string | null
}

export interface PdfPreview {
  bank: string
  card_last_four: string | null
  closing_date: string | null
  due_date: string | null
  total_amount: string | null
  items_count: number
  items_sum: string
  items: PdfPreviewItem[]
  warnings: string[]
  is_valid: boolean
}

export interface PdfPreviewResponse {
  file_path: string
  preview: PdfPreview
}

export interface PdfConfirmResponse {
  import_id: string
  status: string
  summary: {
    saved: number
    duplicates: number
    errors: string[]
  }
}