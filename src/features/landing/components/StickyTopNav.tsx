"use client";

import type { MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_SECTIONS } from "../data/landing.data";

interface StickyTopNavProps {
  visible: boolean;
  activeSection: string;
  isAuthenticated: boolean;
  onScrollToTop: () => void;
  onNavClick: (e: MouseEvent<HTMLAnchorElement>, sectionId: string) => void;
}

export function StickyTopNav({
  visible,
  activeSection,
  isAuthenticated,
  onScrollToTop,
  onNavClick,
}: StickyTopNavProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: -72, opacity: 0, filter: "blur(6px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: -72, opacity: 0, filter: "blur(6px)" }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-0 top-0 z-50 hidden border-b border-slate-200/80 bg-[#FAFAF8]/90 backdrop-blur-md md:block"
        >
          <div className="mx-auto flex max-w-[1320px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={onScrollToTop}
              className="flex items-center gap-2 cursor-pointer"
            >
              <Image
                src="/images/logo-genbi-unsil.png"
                alt="Logo GenBI Unsil"
                width={28}
                height={28}
                className="h-7 w-7 object-contain"
              />
              <span className="text-base font-extrabold tracking-tight text-[#00338D]">
                GENergy
              </span>
            </button>

            <nav className="flex items-center gap-7 text-xs font-semibold text-slate-600">
              {NAV_SECTIONS.map((sec) => {
                const isAct = activeSection === sec.id;
                return (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    onClick={(e) => onNavClick(e, sec.id)}
                    className={cn(
                      "relative py-1 transition-colors hover:text-[#0F172A]",
                      isAct && "text-[#0F172A]"
                    )}
                  >
                    {sec.label}
                    {isAct && (
                      <motion.span
                        layoutId="landing-scroll-underline"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 30,
                        }}
                        className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#E31E24]"
                      />
                    )}
                  </a>
                );
              })}
            </nav>

            <Link
              href={isAuthenticated ? "/portal" : "/login"}
              className="group inline-flex items-center gap-2 rounded-full bg-[#00338D] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#E31E24]"
            >
              <span>{isAuthenticated ? "Portal" : "Masuk"}</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#00338D] transition-transform group-hover:rotate-12 group-hover:text-[#E31E24]">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
