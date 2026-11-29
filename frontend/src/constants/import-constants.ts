type ImportStatusBadgeVariant = "default" | "secondary" | "destructive" | "outline"

export const IMPORT_STATUS_CONFIG: Record<
  string,
  { label: string; variant: ImportStatusBadgeVariant }
> = {
  uploaded: { label: "Uploaded", variant: "outline" },
  processing: { label: "Processing", variant: "secondary" },
  completed: { label: "Completed", variant: "default" },
  error: { label: "Error", variant: "destructive" },
}