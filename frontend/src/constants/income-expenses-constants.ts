export const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const

/** Ranges with at most this many distinct days open on daily columns instead of monthly columns */
export const MAX_ROOT_DAY_COUNT = 31

export const drilldownHints = {
  years: "Click a year to break it into months",
  months: "Click a month to break it into days",
  days: "Daily breakdown",
} as const