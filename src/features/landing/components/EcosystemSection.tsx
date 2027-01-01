"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Layers, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { PORTAL_PILLARS } from "../data/landing.data";
import { ScrollRevealSection } from "./ScrollRevealSection";

export function EcosystemSection() {
  const [activePillar, setActivePillar] = useState<string>("absensi");
  const [showOverlaySpecs, setShowOverlaySpecs] = useState(true);

  return (
    <ScrollRevealSection
      id="ekosistem"
      className="mx-auto max-w-[1320px] px-3 py-10 sm:px-6 sm:py-14 lg:px-8"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="relative h-80 overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-900 shadow-xs sm:h-96">
            <Image
              src="/images/prog-creative.jpg"
              alt="Creative Studio GENergy"
              fill
              sizes="(max-width: 1024px) 100vw, 640px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-transparent" />

            <button
              type="button"
              onClick={() => setShowOverlaySpecs((v) => !v)}
              className="relative z-20 float-right m-4 inline-flex items-center gap-1.5 rounded-full bg-[#E31E24] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition-transform hover:scale-105 cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{showOverlaySpecs ? "Tutup Spec" : "Lihat Spec"}</span>
            </button>

            <AnimatePresence>
              {showOverlaySpecs && (
                <motion.div
                  initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: 12, filter: "blur(4px)" }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-x-4 bottom-4 grid grid-cols-2 gap-2"
                >
                  <div className="rounded-2xl bg-white/95 px-3.5 py-2.5 backdrop-blur-xs">
                    <p className="font-mono text-[10px] font-bold uppercase text-slate-400">
                      KOLABORASI
                    </p>
                    <p className="text-xs font-bold text-[#00338D]">
                      Pengurus &amp; Anggota
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#E31E24] px-3.5 py-2.5 text-white">
                    <p className="font-mono text-[10px] font-bold uppercase text-rose-100">
                      KEHADIRAN
                    </p>
                    <p className="text-xs font-bold">Bidang, GenBI &amp; BI</p>
                  </div>
                  <div className="rounded-2xl bg-white/95 px-3.5 py-2.5 backdrop-blur-xs">
                    <p className="font-mono text-[10px] font-bold uppercase text-slate-400">
                      KREATIF
                    </p>
                    <p className="text-xs font-bold text-slate-900">
                      Brief hingga Publikasi
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/95 px-3.5 py-2.5 backdrop-blur-xs">
                    <p className="font-mono text-[10px] font-bold uppercase text-slate-400">
                      APRESIASI
                    </p>
                    <p className="text-xs font-bold text-slate-900">
                      Poin &amp; Rapor PDF
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="lg:col-span-6">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Satu ruang kerja untuk gerak GenBI Unsil.
          </h2>

          <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
            {PORTAL_PILLARS.map((item) => {
              const open = activePillar === item.id;
              return (
                <div key={item.id} className="py-4">
                  <button
                    type="button"
                    onClick={() => setActivePillar(item.id)}
                    className="flex w-full items-center justify-between text-left cursor-pointer"
                  >
                    <span className="text-base font-bold text-slate-900">
                      {item.title}
                    </span>
                    <span
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-full transition-colors",
                        open
                          ? "bg-[#00338D] text-white"
                          : "bg-slate-100 text-slate-600"
                      )}
                    >
                      {open ? (
                        <Minus className="h-3.5 w-3.5" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" />
                      )}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{
                          duration: 0.3,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="overflow-hidden pt-2.5 pr-8 text-sm leading-relaxed text-slate-600"
                      >
                        {item.desc}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </ScrollRevealSection>
  );
}
