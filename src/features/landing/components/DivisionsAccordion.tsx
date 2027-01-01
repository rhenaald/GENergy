"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { DIVISIONS_SHOWCASE } from "../data/landing.data";
import { ScrollRevealSection } from "./ScrollRevealSection";

export function DivisionsAccordion() {
  const [expandedDiv, setExpandedDiv] = useState<string>("01");

  return (
    <ScrollRevealSection
      id="bidang"
      className="mx-auto max-w-[1320px] px-3 py-10 sm:px-6 sm:py-14 lg:px-8"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Bidang &amp; Biro GenBI Unsil
          </h2>
        </div>
        <p className="max-w-xs text-sm text-slate-500">
          Lima bidang gerak dan Biro Medinkom dengan tugas, event, serta
          kolaborasi konten terstruktur.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:gap-3">
        {DIVISIONS_SHOWCASE.map((div) => {
          const isOpen = expandedDiv === div.num;
          return (
            <motion.div
              layout
              key={div.num}
              onClick={() => setExpandedDiv(div.num)}
              whileHover={!isOpen ? { y: -4 } : undefined}
              transition={{
                layout: {
                  type: "spring",
                  stiffness: 220,
                  damping: 26,
                  mass: 0.85,
                },
              }}
              className={cn(
                "group relative flex flex-col justify-between overflow-hidden rounded-[1.75rem] border p-5 transition-colors duration-300 cursor-pointer",
                isOpen
                  ? "border-[#00338D] bg-[#00338D] text-white shadow-md lg:flex-[2.4]"
                  : "border-slate-200 bg-white/85 text-slate-900 hover:border-[#00338D]/30 hover:bg-white lg:flex-1"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={cn(
                    "font-mono text-xs font-bold",
                    isOpen ? "text-[#FCA5A5]" : "text-slate-400"
                  )}
                >
                  {div.num}
                </span>

                <motion.button
                  type="button"
                  aria-label={`Toggle ${div.name}`}
                  animate={{ rotate: isOpen ? 90 : 0 }}
                  transition={{ type: "spring", stiffness: 320, damping: 24 }}
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors",
                    isOpen
                      ? "bg-[#E31E24] text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-600 group-hover:bg-blue-50 group-hover:text-[#00338D]"
                  )}
                >
                  {isOpen ? (
                    <X className="h-3.5 w-3.5" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                </motion.button>
              </div>

              <div className="mt-6">
                <h3
                  className={cn(
                    "text-base font-bold tracking-tight sm:text-lg",
                    isOpen ? "text-white" : "text-slate-900"
                  )}
                >
                  {div.name}
                </h3>
                <p
                  className={cn(
                    "mt-1 text-xs",
                    isOpen ? "text-slate-200" : "text-slate-500"
                  )}
                >
                  {div.short}
                </p>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, y: 8 }}
                      animate={{ opacity: 1, height: "auto", y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -4 }}
                      transition={{
                        duration: 0.32,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="overflow-hidden"
                    >
                      <p className="mt-3 border-t border-white/15 pt-3 text-xs leading-relaxed text-slate-200">
                        {div.detail}
                      </p>
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.45, delay: 0.1 }}
                        style={{ originX: 0 }}
                        className="mt-4 h-1 w-full rounded-full bg-[#E31E24]"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>
    </ScrollRevealSection>
  );
}
