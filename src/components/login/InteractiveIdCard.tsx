"use client";

import React, { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { Mail, ShieldCheck } from "lucide-react";

interface InteractiveIdCardProps {
  fullName: string;
  nim: string;
  divisionName: string;
  roleLabel: string;
  prodi: string;
}

const BARCODE_BARS = [
  3, 1, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 1, 4, 2, 1, 2, 3, 1, 2, 1, 4, 1, 2, 3, 1,
  2, 1, 3, 2,
];

export function InteractiveIdCard({
  fullName,
  nim,
  divisionName,
  roleLabel,
  prodi,
}: InteractiveIdCardProps) {
  // Elastic drag x/y for pulling the lanyard
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);

  // SVG lanyard endpoints locked directly to the card's top clip (never detaches!)
  const strapEndX = useTransform(dragX, (x) => 160 + x);
  const strapEndY = useTransform(dragY, (y) => 64 + y);

  // Continuous 3D spin (rotateY) + subtle tilt (rotateX)
  const spinTarget = useRef(0);
  const rawSpinY = useMotionValue(0);
  const rawTiltX = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(30);

  const rotateY = useSpring(rawSpinY, { stiffness: 150, damping: 20 });
  const rotateX = useSpring(rawTiltX, { stiffness: 220, damping: 22 });

  const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0) 62%)`;

  const lastPointerX = useRef<number | null>(null);
  const isDraggingRef = useRef(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawTiltX.set((0.5 - py) * 18);
    glareX.set(px * 100);
    glareY.set(py * 100);

    if (isDraggingRef.current && lastPointerX.current !== null) {
      const dx = e.clientX - lastPointerX.current;
      spinTarget.current += dx * 1.15;
      rawSpinY.set(spinTarget.current);
      lastPointerX.current = e.clientX;
    } else if (!isDraggingRef.current) {
      const baseAngle = Math.round(spinTarget.current / 180) * 180;
      spinTarget.current = baseAngle;
      rawSpinY.set(baseAngle + (px - 0.5) * 26);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    lastPointerX.current = e.clientX;
  };

  const handlePointerUpOrLeave = () => {
    if (isDraggingRef.current) {
      const snapped = Math.round(spinTarget.current / 180) * 180;
      spinTarget.current = snapped;
      rawSpinY.set(snapped);
    }
    isDraggingRef.current = false;
    lastPointerX.current = null;
    rawTiltX.set(0);
    glareX.set(50);
    glareY.set(30);
  };

  return (
    <div className="relative flex flex-col items-center pt-16 select-none">
      {/* Dynamic SVG Lanyard Strap: always anchored to top center (160, 0) & connected to card clip */}
      <svg
        width="320"
        height="240"
        viewBox="0 0 320 240"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-10 overflow-visible"
      >
        <defs>
          <linearGradient
            id="lanyard-grad"
            x1="160"
            y1="0"
            x2="160"
            y2="140"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#001F5C" />
            <stop offset="100%" stopColor="#00338D" />
          </linearGradient>
        </defs>
        <motion.line
          x1={160}
          y1={0}
          x2={strapEndX}
          y2={strapEndY}
          stroke="url(#lanyard-grad)"
          strokeWidth={26}
          strokeLinecap="butt"
        />
      </svg>

      {/* Compact Pullable + 3D Spinnable Card (with metal clip attached directly on top) */}
      <motion.div
        drag
        dragConstraints={{ top: -12, bottom: 75, left: -55, right: 55 }}
        dragElastic={0.35}
        dragSnapToOrigin
        dragTransition={{ bounceStiffness: 260, bounceDamping: 18 }}
        style={{
          x: dragX,
          y: dragY,
          perspective: 1100,
          transformOrigin: "top center",
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrLeave}
        onPointerLeave={handlePointerUpOrLeave}
        whileDrag={{ cursor: "grabbing" }}
        className="relative z-20 w-[252px] cursor-grab sm:w-[270px]"
      >
        {/* Metal Grommet Clip attached directly to the card */}
        <div className="pointer-events-none absolute -top-3 left-1/2 z-30 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full border-2 border-slate-300 bg-slate-100 shadow-xs">
          <div className="h-2 w-2 rounded-full bg-slate-700" />
        </div>

        <motion.div
          style={{
            rotateX,
            rotateY,
            transformStyle: "preserve-3d",
          }}
          className="relative h-[395px] w-full sm:h-[415px]"
        >
          {/* ==================== FRONT FACE ==================== */}
          <div
            style={{ backfaceVisibility: "hidden" }}
            className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[1.5rem] border border-slate-200/90 bg-white p-4 shadow-[0_20px_50px_-14px_rgba(0,51,141,0.22)]"
          >
            <motion.div
              style={{ background: glareBg }}
              className="pointer-events-none absolute inset-0 z-20"
            />

            {/* Lanyard Hole Punch */}
            <div className="mx-auto h-2.5 w-10 rounded-full border border-slate-200 bg-slate-100" />

            {/* Top Brand Row */}
            <div className="mt-1.5 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/logo-genbi-unsil.png"
                  alt="Logo GenBI Unsil"
                  className="h-6 w-6 object-contain"
                />
                <div>
                  <p className="text-[11px] font-extrabold tracking-tight text-[#00338D]">
                    GenBI Unsil
                  </p>
                  <p className="font-mono text-[8px] font-semibold uppercase tracking-wider text-slate-400">
                    GENergy Pass
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[9px] font-bold text-[#E31E24]">
                2026/27
              </span>
            </div>

            {/* Framed Character Photo */}
            <div className="relative mt-2.5 overflow-hidden rounded-2xl border border-slate-200 bg-[#0A3D91]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/idcard-avatar.jpg"
                alt="GenBIers"
                className="h-40 w-full object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent px-2.5 pb-2 pt-5">
                <span className="rounded-full bg-[#E31E24] px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white">
                  {roleLabel}
                </span>
                <span className="font-mono text-[9px] font-semibold text-white/95">
                  {nim}
                </span>
              </div>
            </div>

            {/* Member Identity */}
            <div className="mt-2.5">
              <p className="truncate text-sm font-extrabold tracking-tight text-slate-900">
                {fullName}
              </p>
              <p className="truncate text-[11px] font-medium text-[#00338D]">
                {divisionName} &middot; {prodi}
              </p>
            </div>

            {/* Bottom Barcode & Serial */}
            <div className="mt-2.5 flex items-end justify-between border-t border-dashed border-slate-200 pt-2.5">
              <div className="flex h-6 items-stretch gap-[1.5px]">
                {BARCODE_BARS.map((w, idx) => (
                  <span
                    key={idx}
                    style={{ width: `${w}px` }}
                    className="inline-block bg-slate-900"
                  />
                ))}
              </div>
              <div className="text-right">
                <p className="font-mono text-[8px] font-bold text-slate-400">
                  UNSIL-{nim}
                </p>
                <p className="text-[8px] font-semibold text-[#00338D]">
                  Energi untuk Negeri
                </p>
              </div>
            </div>
          </div>

          {/* ==================== BACK FACE ==================== */}
          <div
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
            className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[1.5rem] bg-[#00338D] p-4 text-white shadow-[0_20px_50px_-14px_rgba(0,51,141,0.35)]"
          >
            <motion.div
              style={{ background: glareBg }}
              className="pointer-events-none absolute inset-0 z-20"
            />
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#E31E24]/30 blur-2xl" />

            <div>
              <div className="mx-auto h-2.5 w-10 rounded-full bg-white/20" />

              <div className="mt-3 flex items-center justify-start">
                <span className="rounded-full bg-[#E31E24] px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                  Energi untuk Negeri
                </span>
              </div>

              <div className="mt-4 flex flex-col items-center rounded-2xl border border-white/15 bg-white/10 p-3.5 text-center backdrop-blur-xs">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/logo-genbi-unsil.png"
                    alt="GenBI Unsil"
                    className="h-full w-full object-contain"
                  />
                </div>
                <p className="mt-2.5 text-xs font-extrabold tracking-tight">
                  GENBI KOMISARIAT UNSIL
                </p>
                <p className="mt-1 text-[10px] leading-relaxed text-blue-100">
                  Kartu identitas digital resmi untuk akses portal keaktifan,
                  absensi event, dan kolaborasi tim.
                </p>
              </div>

              <div className="mt-3 space-y-1.5 rounded-2xl border border-white/15 bg-black/15 p-3 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-blue-200">Status</span>
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-300">
                    <ShieldCheck className="h-3 w-3" />
                    Aktif
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-blue-200">Pemegang</span>
                  <span className="max-w-[130px] truncate font-semibold text-white">
                    {fullName}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-blue-200">Divisi</span>
                  <span className="max-w-[130px] truncate font-semibold text-white">
                    {divisionName}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <div className="-mx-4 mb-2.5 h-5 bg-[#001845]" />
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 rounded-full border border-white/45 px-2 py-0.5 text-[8px] font-medium text-white">
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white text-[#00338D]">
                    <svg viewBox="0 0 24 24" className="h-2 w-2 fill-none stroke-current" strokeWidth="2.4">
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
                    </svg>
                  </span>
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white text-[#00338D]">
                    <svg viewBox="0 0 24 24" className="h-2 w-2 fill-current">
                      <path d="M10 8l6 4-6 4V8z" />
                    </svg>
                  </span>
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white text-[#00338D]">
                    <svg viewBox="0 0 24 24" className="h-2 w-2 fill-current">
                      <path d="M16 4c.4 1.8 1.6 3.1 3.4 3.5V10c-1.4-.1-2.6-.5-3.4-1.2v5.7a4.5 4.5 0 1 1-4.5-4.5c.3 0 .6 0 .9.1v2.4a2.2 2.2 0 1 0 1.4 2V4H16z" />
                    </svg>
                  </span>
                  <span>genbiunsil_</span>
                </span>

                <span className="inline-flex items-center gap-1 rounded-full border border-white/45 px-2 py-0.5 text-[7.5px] font-medium text-white">
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white text-[#00338D]">
                    <Mail className="h-2 w-2" />
                  </span>
                  <span>genbiunsilofficial@gmail.com</span>
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
