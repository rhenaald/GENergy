"use client";

import { BarChart3 } from "lucide-react";
import type { ContentProject } from "@/types/genbi";

interface OmfcInsightPanelProps {
  projects: ContentProject[];
}

const INDICATOR_WEIGHTS = [
  { label: "Insight / viral", pct: 30 },
  { label: "Kualitas konten", pct: 25 },
  { label: "Kesesuaian materi", pct: 25 },
  { label: "Ketepatan waktu", pct: 20 },
];

export function OmfcInsightPanel({ projects }: OmfcInsightPanelProps) {
  const totalReach = projects.reduce(
    (sum, cp) => sum + (cp.insight?.reach ?? 0),
    0
  );
  const totalImpressions = projects.reduce(
    (sum, cp) => sum + (cp.insight?.impressions ?? 0),
    0
  );
  const insightProjects = projects.filter((cp) => Boolean(cp.insight));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-3xl bg-[#00338D] p-5 text-white shadow-sm">
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-blue-200">
            TOTAL REACH &middot; DATA TERKUMPUL
          </p>
          <p className="mt-2 font-mono text-3xl font-extrabold">
            {totalReach.toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-[11px] text-blue-100">Akun unik tercapai</p>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">Total Impresi</p>
          <p className="mt-2 font-mono text-3xl font-extrabold text-slate-900">
            {totalImpressions.toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Dari tim yang masuk insight
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">
            Insight Diterima
          </p>
          <p className="mt-2 font-mono text-3xl font-extrabold text-emerald-600">
            {insightProjects.length} / {projects.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Target pengumpulan H+7
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs lg:col-span-7">
          <h3 className="text-sm font-bold text-slate-900">
            Rekap Insight Per Kelompok
          </h3>
          {insightProjects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-[#FAFAF8] py-8 text-center text-xs text-slate-400">
              Belum ada insight H+7 yang masuk. Buka salah satu tim untuk
              mengisi form insight.
            </div>
          ) : (
            <div className="space-y-2.5">
              {insightProjects.map((cp) => (
                <div
                  key={cp.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-[#FAFAF8] p-3.5"
                >
                  <div>
                    <p className="text-xs font-bold text-[#00338D]">
                      {cp.teamName}
                    </p>
                    <p className="text-xs font-semibold text-slate-800">
                      {cp.theme || "Tema menyusul"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                    <span>
                      Reach:{" "}
                      <strong>
                        {cp.insight?.reach.toLocaleString("id-ID")}
                      </strong>
                    </span>
                    <span>
                      Impresi:{" "}
                      <strong>
                        {cp.insight?.impressions.toLocaleString("id-ID")}
                      </strong>
                    </span>
                    <span>
                      Eng:{" "}
                      <strong>
                        {cp.insight?.engagement.toLocaleString("id-ID")}
                      </strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs lg:col-span-5">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#00338D]" />
            <h3 className="text-sm font-bold text-slate-900">
              Indikator Penilaian BM
            </h3>
          </div>
          <div className="space-y-3 text-xs">
            {INDICATOR_WEIGHTS.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-700">
                    {item.label}
                  </span>
                  <span className="font-mono font-bold text-[#00338D]">
                    {item.pct}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    style={{ width: `${item.pct * 2.5}%` }}
                    className="h-full rounded-full bg-[#00338D]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
