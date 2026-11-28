"use client"

import { motion, useReducedMotion } from "motion/react"
import {
  ComingSoonIllustration,
  type IllustrationTheme,
} from "@/components/shared/coming-soon-illustrations"

interface ComingSoonPageProps {
  heading: string
  description: string
  secondaryText?: string
  theme: IllustrationTheme
}

export function ComingSoonPage({
  heading,
  description,
  secondaryText,
  theme,
}: ComingSoonPageProps) {
  const reduce = useReducedMotion()

  return (
    <div className="relative isolate flex min-h-[75vh] items-center justify-center overflow-hidden rounded-3xl border border-[#26332C] bg-[#0E1411] p-4 sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage: "radial-gradient(#26332C 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-32 h-96 w-96 rounded-full bg-[#10B981]/20 blur-3xl"
        animate={reduce ? undefined : { opacity: [0.5, 0.9, 0.5], scale: [1, 1.08, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-[#14B8A6]/15 blur-3xl"
        animate={reduce ? undefined : { opacity: [0.9, 0.5, 0.9], scale: [1.08, 1, 1.08] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.section
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative z-10 w-full max-w-2xl rounded-2xl border border-[#26332C] bg-[#161F1B]/85 px-6 py-10 text-center shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)] backdrop-blur sm:px-12 sm:py-14"
      >
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1, ease: "easeOut" }}
          className="bg-gradient-to-r from-[#10B981] to-[#14B8A6] bg-clip-text text-4xl font-bold tracking-[0.18em] text-transparent sm:text-6xl"
        >
          COMING SOON
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2, ease: "easeOut" }}
          className="my-8"
        >
          <ComingSoonIllustration theme={theme} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3, ease: "easeOut" }}
          className="space-y-4"
        >
          <h1 className="text-2xl font-semibold tracking-tight text-[#ECF3EE] sm:text-3xl">
            {heading}
          </h1>
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#9BB0A3] sm:text-base">
            {description}
          </p>
          {secondaryText && (
            <p className="text-xs text-[#6C8074] sm:text-sm">{secondaryText}</p>
          )}
        </motion.div>
      </motion.section>
    </div>
  )
}