"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  Layers,
  Menu,
  Minus,
  Plus,
  X,
} from "lucide-react";
import { useGenbi } from "@/context/GenbiContext";
import { cn } from "@/lib/utils";

const PROGRAM_STUDIES = [
  {
    code: "01",
    tag: "PROGRAM / 01 — BANK INDONESIA",
    title: "BI Goes to Campus & Cinta Bangga Paham Rupiah",
    summary:
      "Kolaborasi langsung bersama KPw Bank Indonesia Tasikmalaya untuk memperluas literasi QRIS, ekonomi digital, dan kebanksentralan di Universitas Siliwangi.",
    metric: "15 Poin / Kehadiran",
    image: "/images/prog-seminar.jpg",
  },
  {
    code: "02",
    tag: "PROGRAM / 02 — KOMISARIAT",
    title: "GenBI Unsil Mengabdi & Upgrading Pengurus",
    summary:
      "Aksi pengabdian masyarakat berbasis pemberdayaan UMKM dan edukasi keuangan pelajar di wilayah Priangan Timur.",
    metric: "12 Poin / Kehadiran",
    image: "/images/prog-mengabdi.jpg",
  },
  {
    code: "03",
    tag: "PROGRAM / 03 — KREATIF",
    title: "Creative Content Lab & Publikasi Digital",
    summary:
      "Produksi konten edukatif terstruktur mulai dari pembagian tim, penetapan tema, review brief oleh Admin, hingga publikasi final.",
    metric: "20+ Poin / Proyek",
    image: "/images/prog-creative.jpg",
  },
];

const DIVISIONS_SHOWCASE = [
  {
    num: "01",
    name: "Bid. Soslingmas",
    short: "Sosial, lingkungan hidup & pengabdian masyarakat.",
    detail:
      "Menggerakkan aksi sosial kemasyarakatan, program desa binaan, dan kampanye kampus hijau berkelanjutan di Universitas Siliwangi.",
  },
  {
    num: "02",
    name: "Bid. Pendidikan & Riset",
    short: "Literasi keuangan, riset & GenBI Mengajar.",
    detail:
      "Menyusun modul edukasi kebanksentralan, kajian akademik, serta pendampingan pelajar dan mahasiswa di Priangan Timur.",
  },
  {
    num: "03",
    name: "Bid. Ekraf & Kemitraan",
    short: "Ekonomi kreatif, UMKM binaan & kemitraan.",
    detail:
      "Mendorong kewirausahaan mahasiswa, digitalisasi QRIS untuk UMKM lokal, dan perluasan jejaring kolaborasi eksternal.",
  },
  {
    num: "04",
    name: "Bid. Branding & Marketing",
    short: "Strategi citra organisasi & kampanye publik.",
    detail:
      "Merancang strategi branding GenBI Unsil, publikasi program unggulan, serta penguatan komunikasi organisasi.",
  },
  {
    num: "05",
    name: "Bid. MSDM",
    short: "Pengembangan kapasitas & keaktifan anggota.",
    detail:
      "Mengelola kaderisasi, upgrading internal, monitoring poin keaktifan, dan evaluasi kinerja anggota sepanjang periode.",
  },
  {
    num: "06",
    name: "Biro Medinkom",
    short: "Media, informasi, desain & produksi konten.",
    detail:
      "Mengelola produksi visual, brief konten tim, dokumentasi event, dan publikasi digital resmi GenBI Unsil.",
  },
];

const PORTAL_PILLARS = [
  {
    id: "absensi",
    title: "Kehadiran Event yang Praktis",
    desc: "Catat kehadiran di setiap kegiatan Bidang, GenBI, maupun Bank Indonesia cukup lewat form singkat dan unggah bukti kegiatan.",
  },
  {
    id: "konten",
    title: "Kolaborasi Tim Konten Terarah",
    desc: "Mulai dari pembagian tim dan tema, pengajuan brief, persetujuan Kepala Bidang, hingga pengumpulan karya akhir dalam satu alur rapi.",
  },
  {
    id: "evaluasi",
    title: "Poin Keaktifan & Rapor Anggota",
    desc: "Setiap kontribusi tercatat otomatis menjadi poin keaktifan, peringkat leaderboard, dan rekap rapor evaluasi yang siap dicetak.",
  },
];

const NAV_SECTIONS = [
  { id: "program", label: "Program" },
  { id: "bidang", label: "Bidang" },
  { id: "ekosistem", label: "Ekosistem" },
  { id: "tentang", label: "Tentang" },
];

/**
 * Continuous scroll-driven reveal & exit:
 * Smoothly fades/slides in when scrolling down into view,
 * and smoothly fades/slides out when scrolling back up out of view.
 */
function ScrollRevealSection({
  id,
  className,
  children,
}: {
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 94%", "end 8%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    mass: 0.4,
  });

  const opacity = useTransform(smoothProgress, [0, 0.16, 0.84, 1], [0, 1, 1, 0]);
  const y = useTransform(smoothProgress, [0, 0.16, 0.84, 1], [36, 0, 0, -28]);
  const scale = useTransform(
    smoothProgress,
    [0, 0.16, 0.84, 1],
    [0.97, 1, 1, 0.98]
  );

  return (
    <motion.section
      ref={ref}
      id={id}
      style={{ opacity, y, scale }}
      className={cn("will-change-transform", className)}
    >
      {children}
    </motion.section>
  );
}

export function LandingPage() {
  const { isAuthenticated, state } = useGenbi();
  const [activeProgram, setActiveProgram] = useState(0);
  const [expandedDiv, setExpandedDiv] = useState<string>("01");
  const [activePillar, setActivePillar] = useState<string>("absensi");
  const [showOverlaySpecs, setShowOverlaySpecs] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("program");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

  const currentProgram = PROGRAM_STUDIES[activeProgram];

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 460);

      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24
      ) {
        setActiveSection("tentang");
        return;
      }

      for (const sec of [...NAV_SECTIONS].reverse()) {
        const el = document.getElementById(sec.id);
        if (el && el.getBoundingClientRect().top <= 240) {
          setActiveSection(sec.id);
          break;
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) => {
    e.preventDefault();
    const target = document.getElementById(sectionId);
    if (target) {
      const y = target.getBoundingClientRect().top + window.scrollY - 68;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#0F172A]">
      {/* Mobile Clean Sticky Navbar (Always visible on mobile) */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-[#FAFAF8]/95 backdrop-blur-md md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-2 cursor-pointer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-genbi-unsil.png"
              alt="Logo GenBI Unsil"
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
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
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
                      handleNavClick(e, sec.id);
                      setMobileMenuOpen(false);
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
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Desktop Sticky Scroll-Spy Top Bar */}
      <AnimatePresence>
        {scrolled && (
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
                onClick={scrollToTop}
                className="flex items-center gap-2 cursor-pointer"
              >
                <img
                  src="/images/logo-genbi-unsil.png"
                  alt="Logo GenBI Unsil"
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
                      onClick={(e) => handleNavClick(e, sec.id)}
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

      {/* Balanced Framed Hero Container */}
      <section className="mx-auto max-w-[1320px] px-3 pt-3 pb-10 sm:px-6 sm:pt-4 lg:px-8">
        <div
          ref={heroRef}
          className="relative min-h-[500px] w-full overflow-hidden rounded-[1.5rem] bg-[#001F5C] shadow-sm sm:min-h-[620px] sm:rounded-[2rem]"
        >
          <motion.img
            src="/images/hero-genbi.jpg"
            alt="Kolaborasi Anggota GenBI Unsil"
            style={{ y: heroImageY, scale: heroImageScale }}
            className="absolute inset-0 h-full w-full object-cover object-[50%_75%] will-change-transform"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/65 via-slate-950/45 to-slate-950/75" />

          {/* Desktop Top Bar with Inverted Cutout Notches */}
          <header className="relative z-20 hidden items-start justify-between md:flex">
            <div className="relative flex items-center gap-2.5 rounded-br-[28px] bg-[#FAFAF8] pb-3.5 pl-6 pr-7 pt-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logo-genbi-unsil.png"
                alt="Logo GenBI Unsil"
                className="h-9 w-9 object-contain"
              />
              <span className="text-lg font-extrabold tracking-tight text-[#00338D]">
                GENergy
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="pointer-events-none absolute -right-6 top-0 h-6 w-6 fill-[#FAFAF8]"
              >
                <path d="M0 0h24C10.745 0 0 10.745 0 24V0z" />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="pointer-events-none absolute -bottom-6 left-0 h-6 w-6 fill-[#FAFAF8]"
              >
                <path d="M0 0h24C10.745 0 0 10.745 0 24V0z" />
              </svg>
            </div>

            <nav className="flex items-center gap-8 pt-4 text-xs font-semibold tracking-wide text-white/90">
              {NAV_SECTIONS.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  onClick={(e) => handleNavClick(e, sec.id)}
                  className="transition-colors hover:text-[#FCA5A5]"
                >
                  {sec.label}
                </a>
              ))}
            </nav>

            <div className="relative flex items-center gap-2 rounded-bl-[28px] bg-[#FAFAF8] pb-3.5 pl-6 pr-6 pt-3">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="pointer-events-none absolute -left-6 top-0 h-6 w-6 fill-[#FAFAF8]"
              >
                <path d="M24 0H0c13.255 0 24 10.745 24 24V0z" />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="pointer-events-none absolute -bottom-6 right-0 h-6 w-6 fill-[#FAFAF8]"
              >
                <path d="M24 0H0c13.255 0 24 10.745 24 24V0z" />
              </svg>

              <Link
                href={isAuthenticated ? "/portal" : "/login"}
                className="rounded-full bg-[#00338D] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#E31E24]"
              >
                {isAuthenticated ? "Buka Portal" : "Masuk Portal"}
              </Link>
              <Link
                href={isAuthenticated ? "/portal" : "/login"}
                aria-label="Masuk Portal"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#00338D] text-white transition-transform hover:scale-105 hover:bg-[#E31E24]"
              >
                <ArrowUpRight className="h-4 w-4" />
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
              Ekosistem digital terpadu untuk presensi kegiatan, evaluasi tugas
              bidang, kolaborasi tim konten, hingga pemantauan keaktifan seluruh
              anggota GenBI Unsil.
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
                onClick={(e) => handleNavClick(e, "program")}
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
                  onClick={(e) => handleNavClick(e, sec.id)}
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
          {[
            {
              val: `${state.users.length}+`,
              label: "Anggota Aktif Terdaftar",
              cls: "text-[#00338D]",
            },
            {
              val: "3 Kategori",
              label: "Event Bidang, GenBI & BI",
              cls: "text-[#00338D]",
            },
            {
              val: "4 Tahap",
              label: "Workflow Team Konten",
              cls: "text-[#E31E24]",
            },
            {
              val: "PDF",
              label: "Rapor Evaluasi Anggota",
              cls: "text-[#00338D]",
            },
          ].map((m, idx) => (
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

      {/* Section 2: Program Studies (Continuous Scroll Reveal & Exit) */}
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
              keaktifan, sehingga kontribusi anggota tercatat rapi dan
              transparan.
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
                onClick={(e) => handleNavClick(e, "bidang")}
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
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={currentProgram.image}
                      alt={currentProgram.title}
                      className="h-full w-full object-cover"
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

      {/* Section 3: Bidang & Biro GenBI Unsil (Dynamic Morphing Accordion Cards) */}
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

      {/* Section 4: Ekosistem Digital (Continuous Scroll Reveal & Exit + SVG Line-Draw) */}
      <ScrollRevealSection
        id="ekosistem"
        className="mx-auto max-w-[1320px] px-3 py-10 sm:px-6 sm:py-14 lg:px-8"
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="relative h-80 overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-900 shadow-xs sm:h-96">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/prog-creative.jpg"
                alt="Creative Studio GENergy"
                className="h-full w-full object-cover"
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
                      <p className="text-xs font-bold">
                        Bidang, GenBI &amp; BI
                      </p>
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

      {/* Bottom CTA & Deep Editorial Footer */}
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
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/10 cursor-pointer"
            >
              <span>Kembali ke atas</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      </footer>
    </div>
  );
}
