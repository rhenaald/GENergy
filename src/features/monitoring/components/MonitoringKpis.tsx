"use client";

import { AlertTriangle, Award, Trophy, Users } from "lucide-react";

interface MonitoringKpisProps {
  totalUsers: number;
  totalDivisions: number;
  avgPoints: number;
  totalActivities: number;
  lowActiveCount: number;
}

export function MonitoringKpis({
  totalUsers,
  totalDivisions,
  avgPoints,
  totalActivities,
  lowActiveCount,
}: MonitoringKpisProps) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-2xs">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>Total Anggota</span>
          <Users className="h-4 w-4 text-[#00338D]" />
        </div>
        <p className="mt-2 font-mono text-2xl font-extrabold text-slate-900">
          {totalUsers}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500">
          {totalDivisions} bidang &amp; biro
        </p>
      </div>

      <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-2xs">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>Rata-rata Poin</span>
          <Award className="h-4 w-4 text-[#00338D]" />
        </div>
        <p className="mt-2 font-mono text-2xl font-extrabold text-[#00338D]">
          {avgPoints}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Skala keaktifan 0–100
        </p>
      </div>

      <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-2xs">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>Prestasi &amp; Kesibukan</span>
          <Trophy className="h-4 w-4 text-amber-500" />
        </div>
        <p className="mt-2 font-mono text-2xl font-extrabold text-slate-900">
          {totalActivities}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Rekam jejak tercatat
        </p>
      </div>

      <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-2xs">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>Perlu Perhatian</span>
          <AlertTriangle className="h-4 w-4 text-rose-500" />
        </div>
        <p className="mt-2 font-mono text-2xl font-extrabold text-rose-600">
          {lowActiveCount}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500">Poin di bawah 70</p>
      </div>
    </div>
  );
}
