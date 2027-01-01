"use client";

import { useState, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_SECTIONS } from "../data/landing.data";

interface MobileStickyNavProps {
  activeSection: string;
  isAuthenticated: boolean;
  onScrollToTop: () => void;
  onNavClick: (e: MouseEvent<HTMLAnchorElement>, sectionId: string) => void;
}

export function MobileStickyNav({
  activeSection,
  isAuthenticated,
  onScrollToTop,
  onNavClick,
}: MobileStickyNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-[#FAFAF8]/95 backdrop-blur-md md:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <button
          type="button"
          onClick={onScrollToTop}
          className="flex cursor-pointer items-center gap-2"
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

        <div className="flex items-center gap-2">
          <Link
            href={isAuthenticated ? "/portal" : "/login"}
            className="group inline-flex items-center gap-2 rounded-full bg-[#00338D] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#E31E24]"
          >
            <span>{isAuthenticated ? "Portal" : "Masuk"}</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#00338D] transition-transform group-hover:rotate-12 group-hover:text-[#E31E24]">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </Link>
          <button
            type="button"
            aria-label="Menu Navigasi"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700"
          >
            {menuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-slate-200/80 bg-[#FAFAF8]"
          >
            <div className="flex flex-col gap-1 px-4 py-3">
              {NAV_SECTIONS.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  onClick={(e) => {
                    onNavClick(e, sec.id);
                    setMenuOpen(false);
                  }}
                  className={cn(
                    "rounded-xl px-3 py-2 text-xs font-semibold transition-colors",
                    activeSection === sec.id
                      ? "bg-blue-50 text-[#00338D]"
                      : "text-slate-700 hover:bg-slate-100"
                  )}
                >
                  {sec.label}
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
