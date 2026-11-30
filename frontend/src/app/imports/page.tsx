import type { Metadata } from "next"
import { ImportsView } from "@/features/imports"

export const metadata: Metadata = {
  title: "Statement Imports",
  description:
    "Upload bank statements, inspect import batch history, and review parsed financial records.",
  alternates: {
    canonical: "/imports",
  },
}

export default function ImportsPage() {
  return <ImportsView />
}