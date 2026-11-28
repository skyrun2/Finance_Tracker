"use client"

import { motion, useReducedMotion } from "motion/react"

export type IllustrationTheme = "savings" | "banks" | "providers"

const EMERALD = "#10B981"
const TEAL = "#14B8A6"
const SURFACE = "#1D2823"
const SURFACE_HI = "#24322B"

const LABELS: Record<IllustrationTheme, string> = {
  savings: "Illustration of growing stacks of coins with a rising arrow",
  banks: "Illustration of a modern bank building",
  providers: "Illustration of interconnected payment network nodes",
}

function SavingsArt() {
  const stacks = [
    { cx: 70, coins: 3 },
    { cx: 120, coins: 5 },
    { cx: 170, coins: 7 },
  ]
  return (
    <svg viewBox="0 0 240 180" fill="none" className="h-full w-full" aria-hidden="true">
      <ellipse cx="120" cy="166" rx="96" ry="8" fill={EMERALD} opacity="0.12" />
      {stacks.map((s) =>
        Array.from({ length: s.coins }).map((_, i) => (
          <rect
            key={`${s.cx}-${i}`}
            x={s.cx - 22}
            y={150 - i * 10}
            width="44"
            height="10"
            rx="5"
            fill={i % 2 === 0 ? SURFACE : SURFACE_HI}
            stroke={EMERALD}
            strokeWidth="1.5"
          />
        ))
      )}
      <motion.path
        d="M36 104 L86 72 L118 88 L188 32"
        stroke={TEAL}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.2, delay: 0.4, ease: "easeOut" }}
      />
      <motion.path
        d="M172 30 H190 V48"
        stroke={TEAL}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 1.5 }}
      />
    </svg>
  )
}

function BanksArt() {
  const columns = [72, 104, 136, 168]
  return (
    <svg viewBox="0 0 240 180" fill="none" className="h-full w-full" aria-hidden="true">
      <ellipse cx="120" cy="170" rx="96" ry="8" fill={EMERALD} opacity="0.12" />
      <path
        d="M120 22 L202 62 H38 Z"
        fill={SURFACE}
        stroke={EMERALD}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="120" cy="47" r="7" stroke={TEAL} strokeWidth="2" />
      <rect x="46" y="70" width="148" height="8" rx="2" fill={SURFACE_HI} stroke={EMERALD} strokeWidth="1.5" />
      {columns.map((cx) => (
        <rect
          key={cx}
          x={cx - 9}
          y="82"
          width="18"
          height="58"
          rx="3"
          fill={SURFACE}
          stroke={TEAL}
          strokeWidth="1.5"
        />
      ))}
      <rect x="40" y="142" width="160" height="8" rx="2" fill={SURFACE_HI} stroke={EMERALD} strokeWidth="1.5" />
      <rect x="32" y="150" width="176" height="9" rx="2" fill={SURFACE} stroke={EMERALD} strokeWidth="1.5" />
    </svg>
  )
}

const SATELLITES = [
  { x: 48, y: 46 },
  { x: 192, y: 46 },
  { x: 30, y: 118 },
  { x: 210, y: 118 },
  { x: 120, y: 160 },
]

function ProvidersArt({ still }: { still: boolean }) {
  return (
    <svg viewBox="0 0 240 180" fill="none" className="h-full w-full" aria-hidden="true">
      <circle cx="120" cy="86" r="34" stroke={EMERALD} strokeOpacity="0.35" strokeDasharray="3 5" />
      {SATELLITES.map((s, i) => (
        <g key={i}>
          <line
            x1="120"
            y1="86"
            x2={s.x}
            y2={s.y}
            stroke={EMERALD}
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <motion.circle
            cx={s.x}
            cy={s.y}
            r="15"
            fill={TEAL}
            initial={{ opacity: 0.15 }}
            animate={still ? { opacity: 0.2 } : { opacity: [0.12, 0.45, 0.12] }}
            transition={{ duration: 3, repeat: Infinity, delay: i * 0.5, ease: "easeInOut" }}
          />
          <circle cx={s.x} cy={s.y} r="9" fill={SURFACE} stroke={TEAL} strokeWidth="2" />
          <circle cx={s.x} cy={s.y} r="3" fill={EMERALD} />
        </g>
      ))}
      <circle cx="120" cy="86" r="22" fill={SURFACE} stroke={EMERALD} strokeWidth="2" />
      <circle cx="120" cy="86" r="12" fill={SURFACE_HI} stroke={TEAL} strokeWidth="1.5" />
      <circle cx="120" cy="86" r="5" fill={EMERALD} />
    </svg>
  )
}

export function ComingSoonIllustration({ theme }: { theme: IllustrationTheme }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      role="img"
      aria-label={LABELS[theme]}
      animate={reduce ? undefined : { y: [0, -8, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      className="mx-auto h-44 w-56 sm:h-52 sm:w-64"
    >
      {theme === "banks" ? (
        <BanksArt />
      ) : theme === "providers" ? (
        <ProvidersArt still={!!reduce} />
      ) : (
        <SavingsArt />
      )}
    </motion.div>
  )
}