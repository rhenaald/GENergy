"use client";

import Image from "next/image";
import { motion, type MotionValue } from "framer-motion";
import { Mail, ShieldCheck } from "lucide-react";
import {
  ID_CARD_CONTACT_EMAIL,
  ID_CARD_SOCIAL_HANDLE,
} from "../data/id-card.data";

interface IdCardBackFaceProps {
  fullName: string;
  divisionName: string;
  glareBg: MotionValue<string>;
}

export function IdCardBackFace({
  fullName,
  divisionName,
  glareBg,
}: IdCardBackFaceProps) {
  return (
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
            <Image
              src="/images/logo-genbi-unsil.png"
              alt="GenBI Unsil"
              width={36}
              height={36}
              className="h-full w-full object-contain"
            />
          </div>
          <p className="mt-2.5 text-xs font-extrabold tracking-tight">
            GENBI KOMISARIAT UNSIL
          </p>
          <p className="mt-1 text-[10px] leading-relaxed text-blue-100">
            Kartu identitas digital resmi untuk akses portal keaktifan, absensi
            event, dan kolaborasi tim.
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
              <svg
                viewBox="0 0 24 24"
                className="h-2 w-2 fill-none stroke-current"
                strokeWidth="2.4"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle
                  cx="17.5"
                  cy="6.5"
                  r="1"
                  className="fill-current stroke-none"
                />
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
            <span>{ID_CARD_SOCIAL_HANDLE}</span>
          </span>

          <span className="inline-flex items-center gap-1 rounded-full border border-white/45 px-2 py-0.5 text-[7.5px] font-medium text-white">
            <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white text-[#00338D]">
              <Mail className="h-2 w-2" />
            </span>
            <span>{ID_CARD_CONTACT_EMAIL}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
