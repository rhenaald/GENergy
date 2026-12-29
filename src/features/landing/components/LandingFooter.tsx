"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUp, ArrowUpRight, CheckCircle2 } from "lucide-react";

interface LandingFooterProps {
  isAuthenticated: boolean;
  onScrollToTop: () => void;
}

export function LandingFooter({
  isAuthenticated,
  onScrollToTop,
}: LandingFooterProps) {
  return (
    <footer
      id="tentang"
      className="mx-auto max-w-[1320px] px-3 pb-6 pt-6 sm:px-6 sm:pb-8 lg:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, filter: "blur(4px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: false, amount: 0.15 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-[1.5rem] bg-[#00338D] px-5 py-10 text-white sm:rounded-[2rem] sm:px-10 sm:py-14"
      >
        <div className="flex flex-col justify-between gap-6 border-b border-white/15 pb-10 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Siap mulai berkolaborasi?
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={isAuthenticated ? "/portal" : "/login"}
              className="rounded-full bg-[#E31E24] px-6 py-3 text-sm font-bold text-white transition-transform hover:scale-[1.03]"
            >
              {isAuthenticated ? "Buka Dashboard" : "Masuk Sekarang"}
            </Link>
            <Link
              href={isAuthenticated ? "/portal" : "/login"}
              aria-label="Masuk Sekarang"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#00338D] transition-transform hover:scale-105 hover:rotate-12"
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-blue-100">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#FCA5A5]" />
            <span>
              GENergy &mdash; Portal Internal GenBI Komisariat Universitas
              Siliwangi
            </span>
          </div>

          <button
            type="button"
            onClick={onScrollToTop}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/10 cursor-pointer"
          >
            <span>Kembali ke atas</span>
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    </footer>
  );
}
