"use client";

import { useState, type MouseEvent } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { PROGRAM_STUDIES } from "../data/landing.data";
import { ScrollRevealSection } from "./ScrollRevealSection";

interface ProgramShowcaseProps {
  onNavClick: (e: MouseEvent<HTMLAnchorElement>, sectionId: string) => void;
}

export function ProgramShowcase({ onNavClick }: ProgramShowcaseProps) {
  const [activeProgram, setActiveProgram] = useState(0);
  const currentProgram = PROGRAM_STUDIES[activeProgram];

  return (
    <ScrollRevealSection
      id="program"
      className="mx-auto max-w-[1320px] px-3 py-10 sm:px-6 sm:py-14 lg:px-8"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Gerakan kolaboratif yang{" "}
            <span className="relative inline-block px-1">
              <span className="relative z-10">berdampak nyata.</span>
              <motion.span
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: false, amount: 0.6 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                style={{ originX: 0 }}
                className="absolute bottom-1 left-0 right-0 h-3.5 rounded-sm bg-blue-100"
              />
            </span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            Setiap program GenBI Unsil terhubung langsung dengan sistem poin
            keaktifan, sehingga kontribusi anggota tercatat rapi dan transparan.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {PROGRAM_STUDIES.map((prog, idx) => {
              const active = idx === activeProgram;
              return (
                <button
                  key={prog.code}
                  type="button"
                  onClick={() => setActiveProgram(idx)}
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-full font-mono text-xs font-bold transition-all cursor-pointer",
                    active
                      ? "scale-105 bg-[#00338D] text-white ring-2 ring-[#E31E24] ring-offset-2"
                      : "border border-slate-300 bg-white text-slate-600 hover:border-[#00338D]"
                  )}
                >
                  {prog.code}
                </button>
              );
            })}

            <a
              href="#bidang"
              onClick={(e) => onNavClick(e, "bidang")}
              className="group ml-1 inline-flex items-center gap-2 rounded-full bg-[#00338D] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-white transition-colors duration-300 hover:bg-[#E31E24]"
            >
              <span>Bidang Kami</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E31E24] text-white transition-colors duration-300 group-hover:bg-white group-hover:text-[#E31E24]">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xs">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentProgram.code}
                initial={{ opacity: 0, x: 28, filter: "blur(4px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: -28, filter: "blur(4px)" }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="relative h-64 w-full overflow-hidden sm:h-72">
                  <Image
                    src={currentProgram.image}
                    alt={currentProgram.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 760px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />

                  <div className="group/card absolute right-4 top-4 rounded-2xl border border-white/30 bg-white/75 px-3.5 py-2 backdrop-blur-md transition-colors duration-300 hover:bg-white">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold text-slate-800">
                        PROGRAM / {currentProgram.code}
                      </span>
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E31E24] text-white">
                        <ArrowUpRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-white/95 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#00338D] backdrop-blur-xs">
                      {currentProgram.tag}
                    </span>
                    <span className="rounded-full bg-[#E31E24] px-3 py-1 text-[11px] font-bold text-white">
                      {currentProgram.metric}
                    </span>
                  </div>
                </div>

                <div className="p-6 sm:p-8">
                  <h3 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    {currentProgram.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {currentProgram.summary}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </ScrollRevealSection>
  );
}
