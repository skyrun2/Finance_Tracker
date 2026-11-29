import { formatDate } from "./format-utils"
import type { GetDateRange, DateDifference } from "@/types"
import type { DateRangeValue } from "@/components/shared/date-range-picker"

export interface RollingWindow {
  startDate: string; // "YYYY-MM-DD"
  endDate: string; // "YYYY-MM-DD"
}

export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function computeRolling30Days(latestDateStr: string | null | undefined) {
  if (!latestDateStr) return null
  const normalized = latestDateStr.includes("T")
    ? latestDateStr
    : `${latestDateStr}T00:00:00`
  const end = new Date(normalized)
  if (Number.isNaN(end.getTime())) return null

  const start = new Date(end)
  start.setDate(end.getDate() - 29)

  const toISO = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`

  return {
    startDate: toISO(start),
    endDate: toISO(end),
    label: `${formatDate(toISO(start))} – ${formatDate(toISO(end))}`,
  }
}

export function getDateTimeRange({ startDate, endDate }: GetDateRange) {
  const now = new Date();

  const formatTime = (date: Date) => {
    const pad = (n: number) => String(n).padStart(2, "0");

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  };

  return {
    start_date: `${startDate} 00:00:00`,
    end_date:
      endDate === formatTime(now).slice(0, 10)
        ? formatTime(now)
        : `${endDate} 23:59:59`,
  };
}

export function getDateDifference(startDate: string, endDate: string): DateDifference {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);

  const msPerDay = 1000 * 60 * 60 * 24;

  const days = Math.floor(
    (Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()) -
      Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())) /
      msPerDay
  )+1;

  const months =
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth()) -
    (end.getDate() < start.getDate() ? 1 : 0)+1;

  const years = Math.floor(months / 12)+1;

  return { days, months, years };
}

export function applyDateRangeParams(params:URLSearchParams,range:DateRangeValue){
  const dateTimeRange = getDateTimeRange({"startDate":range.startDate,"endDate":range.endDate})
      
  if (range.preset === "CUSTOM") {
    params.set("start_date", dateTimeRange.start_date)
    params.set("end_date", dateTimeRange.end_date)
  } else if (range.preset === "ALL") {
    params.set("get_all", "true")
  } else {
    const value = range.preset.slice(0, -1)
    const unit = range.preset.slice(-1)

    if (unit === "D") params.set("days", value)
    else if (unit === "M") params.set("months", value)
    else if (unit === "Y") params.set("years", value)
  }
  return  params.toString()
}