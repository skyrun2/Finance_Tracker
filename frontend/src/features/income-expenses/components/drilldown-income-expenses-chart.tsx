"use client"

import { useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ChevronLeft } from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { ChartTooltip } from "@/components/shared/chart-tooltip"
import { Button } from "@/components/ui/button"
import { drilldownHints } from "@/constants/income-expenses-constants"
import { useChartDrilldown } from "@/hooks/use-chart-drilldown"
import type { MonthlyHistoryPoint } from "@/types"
import { cn } from "@/utils/cn"

type ZoomDirection = "in" | "out"

interface DrilldownIncomeExpensesChartProps {
  flowPoints: MonthlyHistoryPoint[]
  isValuesVisible: boolean
  currencySymbol: string
}

interface BarClickRect {
  x?: number | string
  width?: number | string
}

const tickStyle = { fontSize: 12, fill: "var(--text-secondary)" }
const compactFormatter = new Intl.NumberFormat("en-NG", { notation: "compact" })

const zoomVariants = {
  enter: (direction: ZoomDirection) => ({
    opacity: 0,
    scale: direction === "in" ? 0.8 : 1.15,
  }),
  center: { opacity: 1, scale: 1 },
  exit: (direction: ZoomDirection) => ({
    opacity: 0,
    scale: direction === "in" ? 1.15 : 0.8,
  }),
}

export function DrilldownIncomeExpensesChart({
  flowPoints,
  isValuesVisible,
  currencySymbol,
}: DrilldownIncomeExpensesChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()
  const [zoomDirection, setZoomDirection] = useState<ZoomDirection>("in")
  const [zoomOriginX, setZoomOriginX] = useState(50)

  const {
    bars,
    currentLevel,
    pathKey,
    currentLabel,
    canDrillDown,
    canDrillUp,
    handleDrillDown,
    handleDrillUp,
  } = useChartDrilldown(flowPoints)

  const handleBarClick = (rect: BarClickRect, index: number) => {
    const bar = bars[index]
    if (!bar || !canDrillDown) return

    const containerWidth = containerRef.current?.clientWidth ?? 0
    const centerX = Number(rect.x) + Number(rect.width) / 2
    if (containerWidth > 0 && Number.isFinite(centerX)) {
      setZoomOriginX((centerX / containerWidth) * 100)
    }
    setZoomDirection("in")
    handleDrillDown(bar)
  }

  const handleBackClick = () => {
    setZoomOriginX(50)
    setZoomDirection("out")
    handleDrillUp()
  }

  return (
    <div className="rounded-xl bg-card border border-border p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground mb-1">
            Income vs. Expenses{currentLabel ? ` · ${currentLabel}` : ""}
          </h2>
          <p className="text-xs text-muted-foreground">
            Excludes self-transfers and internal movements ·{" "}
            {drilldownHints[currentLevel]}
          </p>
        </div>
        {canDrillUp && (
          <Button variant="outline" size="sm" onClick={handleBackClick}>
            <ChevronLeft className="h-3.5 w-3.5" /> Back
          </Button>
        )}
      </div>

      <div ref={containerRef} className="overflow-hidden">
        <AnimatePresence mode="wait" initial={false} custom={zoomDirection}>
          <motion.div
            key={pathKey}
            custom={zoomDirection}
            variants={zoomVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              duration: shouldReduceMotion ? 0 : 0.22,
              ease: "easeOut",
            }}
            style={{ transformOrigin: `${zoomOriginX}% 100%` }}
            className={cn(
              canDrillDown && "[&_.recharts-bar-rectangle]:cursor-pointer"
            )}
          >
            {bars.length === 0 ? (
              <div className="h-72 flex items-center justify-center text-sm text-tertiary-foreground">
                No income or expense activity in this period
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={bars}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border-hairline)"
                  />
                  <XAxis dataKey="label" tick={tickStyle} />
                  <YAxis
                    tick={tickStyle}
                    tickFormatter={(value) =>
                      isValuesVisible
                        ? `${currencySymbol}${compactFormatter.format(Number(value))}`
                        : ""
                    }
                  />
                  <Tooltip
                    content={<ChartTooltip />}
                    cursor={{ fill: "var(--bg-hover)" }}
                  />
                  <Legend />
                  <Bar
                    dataKey="income"
                    name="Income"
                    fill="var(--chart-1)"
                    radius={[4, 4, 0, 0]}
                    onClick={handleBarClick}
                  />
                  <Bar
                    dataKey="expenses"
                    name="Expenses"
                    fill="var(--chart-3)"
                    radius={[4, 4, 0, 0]}
                    onClick={handleBarClick}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}