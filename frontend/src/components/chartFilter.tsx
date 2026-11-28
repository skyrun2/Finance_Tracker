import { useState, useMemo, useEffect } from "react";

type Granularity = "days" | "months" | "years";

export interface FilterValue {
  type: Granularity;
  start: string; // days: YYYY-MM-DD | months: YYYY-MM | years: YYYY
  end: string;
  range:number
}

interface FilterByProps {
  onApply?: (value: FilterValue | null) => void;
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
type Steps = "choose" | "range"

export default function ChartFilter({ onApply }: FilterByProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Steps>("choose");
  const [type, setType] = useState<Granularity | null>(null);
  const [applied, setApplied] = useState<FilterValue | null>(null);

  // range state
  const thisYear = new Date().getFullYear();
  const [dayStart, setDayStart] = useState("");
  const [dayEnd, setDayEnd] = useState("");
  const [monthYear, setMonthYear] = useState(thisYear);
  const [monthStart, setMonthStart] = useState<number | null>(null);
  const [monthEnd, setMonthEnd] = useState<number | null>(null);
  const [yearStart, setYearStart] = useState<number | null>(null);
  const [yearEnd, setYearEnd] = useState<number | null>(null);
  const [yearPageStart, setYearPageStart] = useState(thisYear - 11);

  const years = useMemo(
    () => Array.from({ length: 12 }, (_, i) => yearPageStart + i),
    [yearPageStart]
  );

  const close = () => {
    setOpen(false);
    setStep("choose");
    setType(null);
  };

  const pick = (g: Granularity) => {
    setType(g);
    setStep("range");
  };

  const pad = (n: number) => String(n + 1).padStart(2, "0");

  const isValid = () => {
    if (type === "days") return !!dayStart && !!dayEnd && dayStart <= dayEnd;
    if (type === "months") return monthStart !== null && monthEnd !== null;
    if (type === "years") return yearStart !== null && yearEnd !== null;
    return false;
  };

  const apply = () => {
    if (!type || !isValid()) return;
    let value: FilterValue;
    let range = 0;

    if (type === "days") {
      const end_dd = dayEnd.split("-")[2] // of frm yyyy-mm-dd
      const start_dd = dayStart.split("-")[2] // of frm yyyy-mm-dd
      const range = Number(end_dd) - Number(start_dd) +1
      value = { type, start: dayStart, end: dayEnd, range };

        
    } else if (type === "months") {
      const [start,end] = [monthStart!,monthEnd!].sort((a,b)=>a-b)
      console.log({start,end});
      
      range = (end - start)+1
      value = { type, start: `${monthYear}-${pad(start)}`, end: `${monthYear}-${pad(end)}`, range };
    } else {
      const [a,b] = [yearStart!,yearEnd!].sort((a,b)=>b-a)
        range = (b - a)+1
        value = { type, start: String(a), end: String(b), range };
    }
    setApplied(value);
    onApply?.(value);
    
    
    close();
  };
  

  const clear = () => {
    setApplied(null);
    setDayStart("");
    setDayEnd("");
    setMonthStart(null);
    setMonthEnd(null);
    setYearStart(null);
    setYearEnd(null);
    onApply?.(null);
  };

  // generic range-click helper: first click sets start, second sets end
  const rangeClick = (
    n: number,
    start: number | null,
    end: number | null,
    setStart: (v: number | null) => void,
    setEnd: (v: number | null) => void
  ) => {
    if (start === null || (start !== null && end !== null)) {
      setStart(n);
      setEnd(null);
    } else {
      setEnd(n);
    }
  };

  const cell = (selected: boolean, inRange: boolean) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      selected
        ? "bg-indigo-600 text-white"
        : inRange
        ? "bg-indigo-100 text-indigo-700"
        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
    }`;

  const inRange = (n: number, a: number | null, b: number | null) => {
    if (a === null || b === null) return false;
    const [lo, hi] = a < b ? [a, b] : [b, a];
    return n >= lo && n <= hi;
  };

  return (
    <div className="inline-flex items-center gap-2">
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h18l-7 8v6l-4 2v-8L3 4z" />
        </svg>
        Filter
      </button>

      {/* Applied chip */}
      {applied && (
        <span className="flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
          {applied.type}: {applied.start} → {applied.end}
          <button onClick={clear} className="text-indigo-400 hover:text-indigo-700" aria-label="Clear filter">
            ✕
          </button>
        </span>
      )}

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={close}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* STEP 1 */}
            {step === "choose" && (
              <>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">Filter by</h2>
                  <button onClick={close} className="text-gray-400 hover:text-gray-600">✕</button>
                </div>
                <div className="space-y-2">
                  {(["days", "months", "years"] as Granularity[]).map((g) => (
                    <button
                      key={g}
                      onClick={() => {
                        
                        pick(g)
                    }}
                      className="flex w-full items-center justify-between rounded-xl border border-gray-200 px-4 py-3 text-left text-sm font-medium capitalize text-gray-800 hover:border-indigo-500 hover:bg-indigo-50"
                    >
                      {g}
                      <span className="text-gray-400">›</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* STEP 2 */}
            {step === "range" && type && (
              <>
                <div className="mb-4 flex items-center justify-between">
                  <button
                    onClick={() => setStep("choose")}
                    className="text-sm text-gray-500 hover:text-gray-800"
                  >
                    ‹ Back
                  </button>
                  <h2 className="text-lg font-semibold capitalize text-gray-900">
                    Select {type} range
                  </h2>
                  <button onClick={close} className="text-gray-400 hover:text-gray-600">✕</button>
                </div>

                {/* DAYS */}
                {type === "days" && (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-sm text-gray-600">
                      Start date
                      <input
                        type="date"
                        value={dayStart}
                        max={dayEnd || undefined}
                        onChange={(e) => setDayStart(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </label>
                    <label className="text-sm text-gray-600">
                      End date
                      <input
                        type="date"
                        value={dayEnd}
                        min={dayStart || undefined}
                        onChange={(e) => setDayEnd(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </label>
                  </div>
                )}

                {/* MONTHS */}
                {type === "months" && (
                  <>
                    <div className="mb-3 flex items-center justify-center gap-4">
                      <button
                        onClick={() => setMonthYear((y) => y - 1)}
                        className="rounded-lg px-2 py-1 text-gray-600 hover:bg-gray-100"
                      >
                        ‹
                      </button>
                      <span className="text-sm font-semibold text-gray-800">{monthYear}</span>
                      <button
                        onClick={() => setMonthYear((y) => y + 1)}
                        className="rounded-lg px-2 py-1 text-gray-600 hover:bg-gray-100"
                      >
                        ›
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {MONTHS.map((m, i) => (
                        <button
                          key={m}
                          onClick={() => rangeClick(i, monthStart, monthEnd, setMonthStart, setMonthEnd)}
                          className={cell(i === monthStart || i === monthEnd, inRange(i, monthStart, monthEnd))}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-gray-500">
                      Click a start month, then an end month.
                    </p>
                  </>
                )}

                {/* YEARS */}
                {type === "years" && (
                  <>
                    <div className="mb-3 flex items-center justify-center gap-4">
                      <button
                        onClick={() => setYearPageStart((y) => y - 12)}
                        className="rounded-lg px-2 py-1 text-gray-600 hover:bg-gray-100"
                      >
                        ‹
                      </button>
                      <span className="text-sm font-semibold text-gray-800">
                        {years[0]} – {years[years.length - 1]}
                      </span>
                      <button
                        onClick={() => setYearPageStart((y) => y + 12)}
                        className="rounded-lg px-2 py-1 text-gray-600 hover:bg-gray-100"
                      >
                        ›
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {years.map((y) => (
                        <button
                          key={y}
                          onClick={() => rangeClick(y, yearStart, yearEnd, setYearStart, setYearEnd)}
                          className={cell(y === yearStart || y === yearEnd, inRange(y, yearStart, yearEnd))}
                        >
                          {y}
                        </button>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-gray-500">
                      Click a start year, then an end year.
                    </p>
                  </>
                )}

                <div className="mt-6 flex justify-end gap-2">
                  <button
                    onClick={close}
                    className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={apply}
                    disabled={!isValid()}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Apply
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}