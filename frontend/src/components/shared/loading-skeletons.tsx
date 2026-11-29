"use client"

import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/utils/cn"

interface ShimmerBlockProps {
  className?: string
}

export function ShimmerBlock({ className }: ShimmerBlockProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div
      data-slot="skeleton"
      className={cn(
        "relative overflow-hidden rounded-md bg-muted",
        shouldReduceMotion && "animate-pulse",
        className
      )}
    >
      {!shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-foreground/6 to-transparent"
          animate={{ x: ["-100%", "100%"] }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}
    </div>
  )
}

interface SummaryCardsSkeletonProps {
  count?: number
  className?: string
}

export function SummaryCardsSkeleton({
  count = 3,
  className,
}: SummaryCardsSkeletonProps) {
  return (
    <div
      className={cn(
        "grid gap-4 sm:grid-cols-2",
        count === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3",
        className
      )}
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-xl bg-card border border-border p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <ShimmerBlock className="h-3.5 w-24" />
            <ShimmerBlock className="h-8 w-8 rounded-lg" />
          </div>
          <ShimmerBlock className="h-7 w-36" />
          <ShimmerBlock className="h-3 w-32" />
        </div>
      ))}
    </div>
  )
}

interface ChartPanelSkeletonProps {
  heightClassName?: string
  className?: string
}

export function ChartPanelSkeleton({
  heightClassName = "h-72",
  className,
}: ChartPanelSkeletonProps) {
  const barHeights = ["h-20", "h-32", "h-24", "h-40", "h-28", "h-36", "h-44", "h-30"]

  return (
    <div
      className={cn(
        "rounded-xl bg-card border border-border p-5 space-y-4",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div className="space-y-1.5">
          <ShimmerBlock className="h-4 w-36" />
          <ShimmerBlock className="h-3 w-48" />
        </div>
        <ShimmerBlock className="h-4 w-16" />
      </div>
      <div
        className={cn(
          "flex items-end justify-between gap-3 pt-6 px-2",
          heightClassName
        )}
      >
        {barHeights.map((heightClass, index) => (
          <ShimmerBlock
            key={index}
            className={cn("flex-1 rounded-t-md", heightClass)}
          />
        ))}
      </div>
    </div>
  )
}

interface TableRowsSkeletonProps {
  rows?: number
  className?: string
}

export function TableRowsSkeleton({
  rows = 6,
  className,
}: TableRowsSkeletonProps) {
  return (
    <div
      className={cn(
        "rounded-xl bg-card border border-border overflow-hidden",
        className
      )}
    >
      <div className="bg-muted/60 border-b border-border px-4 py-3 flex items-center gap-4">
        <ShimmerBlock className="h-3 w-24" />
        <ShimmerBlock className="h-3 flex-1 max-w-48" />
        <ShimmerBlock className="h-3 w-24 hidden md:block" />
        <ShimmerBlock className="h-3 w-20 ml-auto" />
      </div>
      <div className="divide-y divide-border">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="px-4 py-3.5 flex items-center gap-4">
            <ShimmerBlock className="h-4 w-24 shrink-0" />
            <ShimmerBlock className="h-4 flex-1" />
            <ShimmerBlock className="h-4 w-28 hidden md:block" />
            <ShimmerBlock className="h-4 w-24 hidden lg:block" />
            <ShimmerBlock className="h-4 w-24 shrink-0" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2">
        <div className="space-y-2">
          <ShimmerBlock className="h-8 w-40" />
          <ShimmerBlock className="h-4 w-72" />
        </div>
        <ShimmerBlock className="h-9 w-28 rounded-lg" />
      </div>
      <SummaryCardsSkeleton count={3} />
      <div className="grid gap-6 lg:grid-cols-5">
        <ChartPanelSkeleton className="lg:col-span-3" />
        <ChartPanelSkeleton className="lg:col-span-2" />
      </div>
      <TableRowsSkeleton rows={5} />
    </div>
  )
}

export function AnalyticsPageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-2">
        <div className="space-y-2">
          <ShimmerBlock className="h-8 w-48" />
          <ShimmerBlock className="h-4 w-80" />
        </div>
        <ShimmerBlock className="h-9 w-44 rounded-lg" />
      </div>
      <SummaryCardsSkeleton count={3} />
      <ChartPanelSkeleton heightClassName="h-72" />
      <TableRowsSkeleton rows={5} />
    </div>
  )
}

export function DetailPageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 pb-2">
        <ShimmerBlock className="h-3.5 w-32" />
        <ShimmerBlock className="h-8 w-56" />
        <ShimmerBlock className="h-4 w-64" />
      </div>
      <SummaryCardsSkeleton count={3} />
      <ChartPanelSkeleton heightClassName="h-64" />
      <TableRowsSkeleton rows={5} />
    </div>
  )
}