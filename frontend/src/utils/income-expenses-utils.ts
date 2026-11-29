import { MAX_ROOT_DAY_COUNT, MONTH_LABELS } from "@/constants/income-expenses-constants"
import type {
  DrilldownBar,
  DrilldownPath,
  MonthlyHistoryPoint,
} from "@/types"

function padNumber(value: number): string {
  return String(value).padStart(2, "0")
}

export function getRootDrilldownPath(
  points: MonthlyHistoryPoint[]
): DrilldownPath {
  const years = new Set(points.map((point) => point.year))
  if (years.size > 1) {
    return { level: "years", year: null, month: null }
  }

  const [onlyYear = null] = Array.from(years)
  const months = new Set(points.map((point) => point.month))
  const days = new Set(points.map((point) => `${point.month}-${point.day}`))

  if (months.size > 1 && days.size > MAX_ROOT_DAY_COUNT) {
    return { level: "months", year: onlyYear, month: null }
  }
  return { level: "days", year: null, month: null }
}

export function getChildDrilldownPath(
  path: DrilldownPath,
  bar: DrilldownBar
): DrilldownPath | null {
  if (path.level === "years") {
    return { level: "months", year: bar.year, month: null }
  }
  if (path.level === "months") {
    return { level: "days", year: bar.year, month: bar.month }
  }
  return null
}

export function getDrilldownPathLabel(path: DrilldownPath): string {
  if (path.level === "months" && path.year !== null) {
    return String(path.year)
  }
  if (path.level === "days" && path.year !== null && path.month !== null) {
    return `${MONTH_LABELS[path.month - 1]} ${path.year}`
  }
  return ""
}

export function buildDrilldownBars(
  points: MonthlyHistoryPoint[],
  path: DrilldownPath
): DrilldownBar[] {
  const barsByKey = new Map<string, DrilldownBar>()

  for (const point of points) {
    if (path.year !== null && point.year !== path.year) continue
    if (path.month !== null && point.month !== path.month) continue

    const monthLabel = MONTH_LABELS[point.month - 1]
    let key = String(point.year)
    let label = String(point.year)

    if (path.level === "months") {
      key = `${point.year}-${padNumber(point.month)}`
      label = monthLabel
    } else if (path.level === "days") {
      key = `${point.year}-${padNumber(point.month)}-${padNumber(point.day)}`
      label = `${padNumber(point.day)} ${monthLabel}`
    }

    const existingBar = barsByKey.get(key)
    if (existingBar) {
      existingBar.income += Number(point.income)
      existingBar.expenses += Number(point.expense)
      continue
    }

    barsByKey.set(key, {
      key,
      label,
      year: point.year,
      month: path.level === "years" ? null : point.month,
      income: Number(point.income),
      expenses: Number(point.expense),
    })
  }

  return Array.from(barsByKey.values()).sort((a, b) =>
    a.key.localeCompare(b.key)
  )
}