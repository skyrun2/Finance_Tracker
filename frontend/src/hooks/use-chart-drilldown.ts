"use client"

import { useMemo, useState } from "react"
import type { DrilldownBar, DrilldownPath, MonthlyHistoryPoint } from "@/types"
import {
  buildDrilldownBars,
  getChildDrilldownPath,
  getDrilldownPathLabel,
  getRootDrilldownPath,
} from "@/utils/income-expenses-utils"

export function useChartDrilldown(flowPoints: MonthlyHistoryPoint[]) {
  const [trail, setTrail] = useState<DrilldownPath[]>([])

  const rootPath = useMemo(() => getRootDrilldownPath(flowPoints), [flowPoints])
  const currentPath = trail.length > 0 ? trail[trail.length - 1] : rootPath

  const bars = useMemo(
    () => buildDrilldownBars(flowPoints, currentPath),
    [flowPoints, currentPath]
  )

  const handleDrillDown = (bar: DrilldownBar) => {
    const childPath = getChildDrilldownPath(currentPath, bar)
    if (childPath) {
      setTrail((previousTrail) => [...previousTrail, childPath])
    }
  }

  const handleDrillUp = () => {
    setTrail((previousTrail) => previousTrail.slice(0, -1))
  }

  return {
    bars,
    currentLevel: currentPath.level,
    pathKey: `${currentPath.level}-${currentPath.year ?? "all"}-${currentPath.month ?? "all"}`,
    currentLabel: trail.length > 0 ? getDrilldownPathLabel(currentPath) : null,
    canDrillDown: currentPath.level !== "days",
    canDrillUp: trail.length > 0,
    handleDrillDown,
    handleDrillUp,
  }
}