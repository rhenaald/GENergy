"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { ContentProject } from "@/types/genbi";
import { computeBmFinalScore, getBmPredicate } from "../utils/content.utils";

interface OmfcEvaluationBmPanelProps {
  projects: ContentProject[];
  onSaveEvaluation: (
    projectId: string,
    scores: {
      insightScore: number;
      qualityScore: number;
      materialScore: number;
      timelinessScore: number;
    }
  ) => void;
}

const SCORE_FIELDS = [
  {
    key: "insightScore" as const,
    label: "Insight / viral",
    sub: "Nilai indikator menurut data insight & performa konten",
    weight: "30%",
  },
  {
    key: "qualityScore" as const,
    label: "Kualitas konten",
    sub: "Nilai kualitas produksi dan penyajian konten",
    weight: "25%",
  },
  {
    key: "materialScore" as const,
    label: "Kesesuaian materi",
    sub: "Nilai akurasi serta kesesuaian materi dengan tema",
    weight: "25%",
  },
];

export function OmfcEvaluationBmPanel({
  projects,
  onSaveEvaluation,
}: OmfcEvaluationBmPanelProps) {
  const [selectedId, setSelectedId] = useState<string>(projects[0]?.id ?? "");
  const evalProject =
    projects.find((cp) => cp.id === selectedId) ?? projects[0] ?? null;

  const [insightScore, setInsightScore] = useState(
    evalProject?.bmEvaluation?.insightScore ?? 85
  );
  const [qualityScore, setQualityScore] = useState(
    evalProject?.bmEvaluation?.qualityScore ?? 85
  );
  const [materialScore, setMaterialScore] = useState(
    evalProject?.bmEvaluation?.materialScore ?? 85
  );
  const [timelinessScore, setTimelinessScore] = useState(
    evalProject?.bmEvaluation?.timelinessScore ?? 100
  );
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSelectProject = (projectId: string) => {
    setSelectedId(projectId);
    setSavedNotice(null);
    const next = projects.find((cp) => cp.id === projectId);
    setInsightScore(next?.bmEvaluation?.insightScore ?? 85);
    setQualityScore(next?.bmEvaluation?.qualityScore ?? 85);
    setMaterialScore(next?.bmEvaluation?.materialScore ?? 85);
    setTimelinessScore(next?.bmEvaluation?.timelinessScore ?? 100);
  };

  const liveFinalScore = computeBmFinalScore({
    insightScore,
    qualityScore,
    materialScore,
    timelinessScore,
  });
  const livePredicate = getBmPredicate(liveFinalScore);

  const getValue = (key: "insightScore" | "qualityScore" | "materialScore") => {
    if (key === "insightScore") return insightScore;
    if (key === "qualityScore") return qualityScore;
    return materialScore;
  };

  const setValue = (
    key: "insightScore" | "qualityScore" | "materialScore",
    raw: number
  ) => {
    const clamped = Math.min(100, Math.max(0, raw || 0));
    if (key === "insightScore") setInsightScore(clamped);
    else if (key === "qualityScore") setQualityScore(clamped);
    else setMaterialScore(clamped);
  };

  const evaluatedProjects = projects.filter((cp) => Boolean(cp.bmEvaluation));

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              INPUT NILAI BM
            </p>
            <h2 className="text-base font-bold text-slate-900">
              {evalProject?.teamName ?? "Pilih Kelompok"}
            </h2>
          </div>

          <select
            aria-label="Pilih kelompok untuk dinilai"
            value={evalProject?.id ?? ""}
            onChange={(e) => handleSelectProject(e.target.value)}
            className="rounded-xl border border-slate-200 bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-[#00338D] focus:outline-none"
          >
            {projects.map((cp) => (
              <option key={cp.id} value={cp.id}>
                {cp.teamName}
                {cp.theme ? ` — ${cp.theme.slice(0, 28)}` : ""}
              </option>
            ))}
          </select>
        </div>

        <p className="rounded-2xl bg-[#FAFAF8] px-3.5 py-2 text-[11px] text-slate-500">
          Rumus nilai akhir: <strong>Insight/viral × 30%</strong> +{" "}
          <strong>Kualitas konten × 25%</strong> +{" "}
          <strong>Kesesuaian materi × 25%</strong> +{" "}
          <strong>Ketepatan waktu × 20%</strong>.
        </p>

        <div className="space-y-3">
          {SCORE_FIELDS.map((row) => (
            <div
              key={row.key}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-[#FAFAF8] p-3.5"
            >
              <div>
                <p className="text-xs font-bold text-slate-900">{row.label}</p>
                <p className="text-[11px] text-slate-500">{row.sub}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={100}
                  aria-label={row.label}
                  value={getValue(row.key)}
                  onChange={(e) => setValue(row.key, Number(e.target.value))}
                  className="w-16 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-center font-mono text-xs font-bold text-slate-900 focus:border-[#00338D] focus:outline-none"
                />
                <span className="font-mono text-xs font-bold text-slate-500">
                  {row.weight}
                </span>
              </div>
            </div>
          ))}

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-[#FAFAF8] p-3.5">
            <div>
              <p className="text-xs font-bold text-slate-900">
                Ketepatan waktu
              </p>
              <p className="text-[11px] text-slate-500">
                Tepat waktu 100 · Terlambat 80 · Tidak mengumpulkan 0
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <select
                aria-label="Skor ketepatan waktu"
                value={timelinessScore}
                onChange={(e) => setTimelinessScore(Number(e.target.value))}
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs font-bold text-slate-900 focus:border-[#00338D] focus:outline-none"
              >
                <option value={100}>100 (Tepat waktu)</option>
                <option value={80}>80 (Terlambat)</option>
                <option value={0}>0 (Tidak kumpul)</option>
              </select>
              <span className="font-mono text-xs font-bold text-slate-500">
                20%
              </span>
            </div>
          </div>
        </div>

        {savedNotice && (
          <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>{savedNotice}</span>
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            disabled={!evalProject}
            onClick={() => {
              if (!evalProject) return;
              onSaveEvaluation(evalProject.id, {
                insightScore,
                qualityScore,
                materialScore,
                timelinessScore,
              });
              setSavedNotice(
                `Nilai BM untuk ${evalProject.teamName} tersimpan (${liveFinalScore} — ${livePredicate}).`
              );
            }}
            className="cursor-pointer rounded-full bg-[#00338D] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#00266B] disabled:opacity-50"
          >
            Simpan Penilaian BM
          </button>
        </div>
      </div>

      {/* Live Preview & Rekap Nilai */}
      <div className="space-y-4 lg:col-span-5">
        <div className="rounded-3xl bg-[#00338D] p-6 text-white shadow-sm">
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-blue-200">
            PREDIKSI NILAI AKHIR
          </p>
          <p className="mt-2 font-mono text-5xl font-extrabold leading-none">
            {liveFinalScore}
          </p>
          <p className="mt-2 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white">
            {livePredicate}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/15 pt-4 text-[11px] text-blue-100">
            <span>Insight (30%): {(insightScore * 0.3).toFixed(1)}</span>
            <span>Kualitas (25%): {(qualityScore * 0.25).toFixed(1)}</span>
            <span>Materi (25%): {(materialScore * 0.25).toFixed(1)}</span>
            <span>Waktu (20%): {(timelinessScore * 0.2).toFixed(1)}</span>
          </div>
        </div>

        <div className="space-y-2.5 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-bold text-slate-900">
            Rekap Nilai Tersimpan ({evaluatedProjects.length})
          </h3>
          {evaluatedProjects.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-[#FAFAF8] p-4 text-center text-xs text-slate-400">
              Belum ada nilai BM yang disimpan.
            </p>
          ) : (
            <div className="space-y-2">
              {evaluatedProjects.map((cp) => (
                <button
                  key={cp.id}
                  type="button"
                  onClick={() => handleSelectProject(cp.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-[#FAFAF8] px-3.5 py-2.5 text-left transition-colors hover:border-[#00338D]/30"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#00338D]">
                      {cp.teamName}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {cp.bmEvaluation?.predicate}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-extrabold text-slate-900">
                    {cp.bmEvaluation?.finalScore}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
