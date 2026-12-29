"use client";

import { useRef, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { buildHeroMetrics, NAV_SECTIONS } from "../data/landing.data";

interface HeroSectionProps {
  isAuthenticated: boolean;
  memberCount: number;
  onNavClick: (e: MouseEvent<HTMLAnchorElement>, sectionId: string) => void;
}

export function HeroSection({
  isAuthenticated,
  memberCount,
  onNavClick,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const smoothHero = useSpring(heroProgress, {
    stiffness: 180,
    damping: 28,
  });
  const heroImageY = useTransform(smoothHero, [0, 1], ["0%", "14%"]);
  const heroImageScale = useTransform(smoothHero, [0, 1], [1, 1.08]);
  const heroContentOpacity = useTransform(smoothHero, [0, 0.72], [1, 0]);
  const heroContentY = useTransform(smoothHero, [0, 0.72], [0, -30]);

  const metrics = buildHeroMetrics(memberCount);

  return (
    <section className="mx-auto max-w-[1320px] px-3 pt-3 pb-10 sm:px-6 sm:pt-4 lg:px-8">
      <div
        ref={heroRef}
        className="relative min-h-[500px] w-full overflow-hidden rounded-[1.5rem] bg-[#001F5C] shadow-sm sm:min-h-[620px] sm:rounded-[2rem]"
      >
        <motion.div
          style={{ y: heroImageY, scale: heroImageScale }}
          className="absolute inset-0 will-change-transform"
        >
          <Image
            src="/images/hero-genbi.jpg"
            alt="Kolaborasi Anggota GenBI Unsil"
            fill
            preload
            fetchPriority="high"
            sizes="(max-width: 1320px) 100vw, 1320px"
            className="object-cover object-center"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/65 via-slate-950/45 to-slate-950/75" />

        {/* Top Bar with Inverted Cutout Notches */}
        <header className="relative z-20 flex items-start justify-between">
          <div className="relative flex items-center gap-2 rounded-br-[22px] bg-[#FAFAF8] pb-2.5 pl-3 pr-4 pt-2 sm:gap-2.5 sm:rounded-br-[28px] sm:pb-3.5 sm:pl-6 sm:pr-7 sm:pt-3">
            <Image
              src="/images/logo-genbi-unsil.png"
              alt="Logo GenBI Unsil"
              width={36}
              height={36}
              className="h-8 w-8 object-contain sm:h-9 sm:w-9"
            />
            <span className="text-base font-extrabold tracking-tight text-[#00338D] sm:text-lg">
              GENergy
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute -right-5 top-0 h-5 w-5 fill-[#FAFAF8] sm:-right-6 sm:h-6 sm:w-6"
            >
              <path d="M0 0h24C10.745 0 0 10.745 0 24V0z" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute -bottom-5 left-0 h-5 w-5 fill-[#FAFAF8] sm:-bottom-6 sm:h-6 sm:w-6"
            >
              <path d="M0 0h24C10.745 0 0 10.745 0 24V0z" />
            </svg>
          </div>

          <nav className="hidden items-center gap-8 pt-4 text-xs font-semibold tracking-wide text-white/90 md:flex">
            {NAV_SECTIONS.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                onClick={(e) => onNavClick(e, sec.id)}
                className="transition-colors hover:text-[#FCA5A5]"
              >
                {sec.label}
              </a>
            ))}
          </nav>

          <div className="relative flex items-center gap-1.5 rounded-bl-[22px] bg-[#FAFAF8] pb-2.5 pl-4 pr-3 pt-2 sm:gap-2 sm:rounded-bl-[28px] sm:pb-3.5 sm:pl-6 sm:pr-6 sm:pt-3">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute -left-5 top-0 h-5 w-5 fill-[#FAFAF8] sm:-left-6 sm:h-6 sm:w-6"
            >
              <path d="M24 0H0c13.255 0 24 10.745 24 24V0z" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute -bottom-5 right-0 h-5 w-5 fill-[#FAFAF8] sm:-bottom-6 sm:h-6 sm:w-6"
            >
              <path d="M24 0H0c13.255 0 24 10.745 24 24V0z" />
            </svg>

            <Link
              href={isAuthenticated ? "/portal" : "/login"}
              className="rounded-full bg-[#00338D] px-3.5 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-[#E31E24] sm:px-5 sm:py-2.5 sm:text-xs"
            >
              <span className="sm:hidden">
                {isAuthenticated ? "Portal" : "Masuk"}
              </span>
              <span className="hidden sm:inline">
                {isAuthenticated ? "Buka Portal" : "Masuk Portal"}
              </span>
            </Link>
            <Link
              href={isAuthenticated ? "/portal" : "/login"}
              aria-label="Masuk Portal"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#00338D] text-white transition-transform hover:scale-105 hover:bg-[#E31E24] sm:h-9 sm:w-9"
            >
              <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Link>
          </div>
        </header>

        {/* Centered Hero Content */}
        <motion.div
          style={{ opacity: heroContentOpacity, y: heroContentY }}
          className="relative z-10 flex flex-col items-center justify-center px-5 pb-14 pt-14 text-center sm:px-8 sm:pb-24 sm:pt-28"
        >
          <motion.h1
            initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl text-3xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            Energi Baru untuk Negeri, dari Kampus Unsil.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.7, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3.5 max-w-xl text-xs leading-relaxed text-white/85 sm:mt-4 sm:text-base"
          >
            Platform kolaborasi, absensi event tanpa QR, tugas bidang, dan
            produksi konten kreatif terintegrasi untuk seluruh anggota GenBI
            Unsil.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 flex flex-wrap items-center justify-center gap-2.5 sm:mt-8 sm:gap-3"
          >
            <Link
              href={isAuthenticated ? "/portal" : "/login"}
              className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-white py-1.5 pl-5 pr-1.5 text-xs font-bold text-[#00338D] shadow-md transition-all hover:scale-[1.03] hover:text-white sm:gap-3 sm:py-2 sm:pl-6 sm:pr-2 sm:text-sm"
            >
              <span className="absolute inset-0 -translate-x-full bg-[#E31E24] transition-transform duration-300 ease-out group-hover:translate-x-0" />
              <span className="relative z-10">
                {isAuthenticated ? "Buka Dashboard" : "Explore Portal"}
              </span>
              <span className="relative z-10 flex h-7 w-7 items-center justify-center rounded-full bg-[#00338D] text-white transition-transform duration-300 group-hover:rotate-12 group-hover:bg-white group-hover:text-[#E31E24] sm:h-8 sm:w-8">
                <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </span>
            </Link>

            <a
              href="#program"
              onClick={(e) => onNavClick(e, "program")}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20 sm:px-5 sm:py-3"
            >
              <span>Lihat Program</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </a>
          </motion.div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2 md:hidden">
            {NAV_SECTIONS.slice(0, 3).map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                onClick={(e) => onNavClick(e, sec.id)}
                className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur-xs"
              >
                {sec.label}
              </a>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Editorial Metrics Strip */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:grid-cols-4 sm:gap-4">
        {metrics.map((m, idx) => (
          <motion.div
            key={m.label}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{
              duration: 0.5,
              delay: idx * 0.06,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 sm:px-5 sm:py-4"
          >
            <p className={cn("font-mono text-xl font-extrabold sm:text-2xl", m.cls)}>
              {m.val}
            </p>
            <p className="text-[11px] text-slate-500 sm:text-xs">{m.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
