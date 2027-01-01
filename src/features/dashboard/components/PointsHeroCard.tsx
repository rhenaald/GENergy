"use client";

import { ArrowUpRight } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/skiper";
import type { MainTab } from "@/types/shared";
import type { User } from "@/types/genbi";

interface PointsHeroCardProps {
  currentUser: User;
  divisionName?: string;
  myRank: number;
  totalUsers: number;
  predicateLabel: string;
  onNavigate: (tab: MainTab) => void;
}

export function PointsHeroCard({
  currentUser,
  divisionName,
  myRank,
  totalUsers,
  predicateLabel,
  onNavigate,
}: PointsHeroCardProps) {
  return (
    <div className="relative flex items-center justify-between gap-4 overflow-hidden rounded-3xl bg-gradient-to-br from-[#001845] via-[#00338D] to-[#1D4ED8] px-6 py-5 text-white shadow-xs lg:col-span-6">
      <div className="min-w-0">
        <p className="hidden text-xs font-medium text-blue-100 md:block">
          Selamat datang kembali,
        </p>
        <h1 className="mt-0.5 hidden truncate text-xl font-extrabold tracking-tight md:block sm:text-2xl">
          {currentUser.fullName}
        </h1>
        <h2 className="text-xl font-extrabold tracking-tight text-white md:hidden">
          Kartu Keaktifan
        </h2>
        <p className="mt-0.5 truncate text-xs text-blue-100/90">
          {divisionName} &middot; NPM {currentUser.nim}
        </p>

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
            #{myRank} dari {totalUsers}
          </span>
          <span className="rounded-full bg-[#E31E24] px-2.5 py-0.5 text-[10px] font-bold text-white">
            {predicateLabel}
          </span>
          <button
            type="button"
            onClick={() => onNavigate("rapor")}
            className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#00338D] transition-transform hover:scale-105 cursor-pointer"
          >
            <span>Rapor</span>
            <ArrowUpRight className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("content")}
            className="inline-flex items-center gap-1.5 rounded-full bg-lime-300 px-3 py-1 text-[10px] font-bold text-slate-900 shadow-2xs transition-transform hover:scale-105 hover:bg-lime-200 cursor-pointer"
          >
            <span>Lanjutkan ke kelompokku</span>
            <span>&rarr;</span>
          </button>
        </div>
      </div>

      <div className="shrink-0 text-right">
        <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-blue-200">
          Poin Keaktifan
        </p>
        <div className="mt-0.5 flex items-baseline justify-end gap-1">
          <AnimatedNumber
            value={currentUser.points}
            className="text-5xl font-extrabold leading-none tracking-tight text-white sm:text-6xl"
          />
          <span className="text-xs font-semibold text-blue-200">/ 100</span>
        </div>
      </div>
    </div>
  );
}
