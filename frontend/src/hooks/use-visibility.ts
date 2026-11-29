"use client"

import { useUiStore } from "@/stores/use-ui-store"

export function useVisibility() {
  const visible = useUiStore((state) => state.isValuesVisible)
  const toggle = useUiStore((state) => state.toggleValuesVisibility)
  return { visible, toggle }
}