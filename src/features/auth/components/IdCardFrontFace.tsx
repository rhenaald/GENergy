"use client";

import Image from "next/image";
import { motion, type MotionValue } from "framer-motion";
import { BARCODE_BARS, ID_CARD_PERIOD_LABEL } from "../data/id-card.data";
import type { IdCardIdentity } from "../types/auth.types";

interface IdCardFrontFaceProps extends IdCardIdentity {
  glareBg: MotionValue<string>;
}

export function IdCardFrontFace({
  fullName,
  nim,
  divisionName,
  roleLabel,
  prodi,
  glareBg,
}: IdCardFrontFaceProps) {
  return (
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
          <Image
            src="/images/logo-genbi-unsil.png"
            alt="Logo GenBI Unsil"
            width={24}
            height={24}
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
          {ID_CARD_PERIOD_LABEL}
        </span>
      </div>

      {/* Framed Character Photo */}
      <div className="relative mt-2.5 h-40 w-full overflow-hidden rounded-2xl border border-slate-200 bg-[#0A3D91]">
        <Image
          src="/images/idcard-avatar.jpg"
          alt="GenBIers"
          fill
          sizes="270px"
          loading="eager"
          className="object-cover object-top"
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
  );
}
