"use client";

import { Check, ExternalLink } from "lucide-react";
import { isSafeHttpUrl } from "@/lib/url";
import type { ContentProject } from "@/types/genbi";

interface OmfcReviewBmPanelProps {
  conceptQueue: ContentProject[];
  draftQueue: ContentProject[];
  onOpenWorkspace: (project: ContentProject) => void;
  onReviewConcept: (
    projectId: string,
    decision: "brief_acc" | "revision",
    feedback: string
  ) => void;
  onReviewDraft: (
    projectId: string,
    decision: "draft_approved" | "brief_acc",
    feedback: string
  ) => void;
}

export function OmfcReviewBmPanel({
  conceptQueue,
  draftQueue,
  onOpenWorkspace,
  onReviewConcept,
  onReviewDraft,
}: OmfcReviewBmPanelProps) {
  return (
    <div className="space-y-6">
      {/* 01 · SEBELUM PRODUKSI */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900">
            01 &middot; Antrean Konsep{" "}
            <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[11px] text-amber-800">
              {conceptQueue.length}
            </span>
          </h2>
          <span className="text-[11px] text-slate-500">
            Periksa hook, format, CTA, dan sumber
          </span>
        </div>

        {conceptQueue.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-8 text-center text-xs text-slate-400">
            Antrean konsep kosong — semua konsep sudah ditinjau.
          </div>
        ) : (
          <div className="space-y-3">
            {conceptQueue.map((cp) => (
              <div
                key={cp.id}
                className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#00338D]">
                      {cp.teamName}
                    </p>
                    <h3 className="text-sm font-bold text-slate-900">
                      {cp.theme || "Tema menyusul"}
                    </h3>
                  </div>
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                    Menunggu
                  </span>
                </div>

                <blockquote className="rounded-2xl border border-slate-100 bg-[#FAFAF8] p-3.5 text-xs italic text-slate-700">
                  &ldquo;{cp.brief?.summary}&rdquo;
                </blockquote>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenWorkspace(cp)}
                    className="cursor-pointer text-xs font-semibold text-[#00338D] hover:underline"
                  >
                    Buka workspace tim &rarr;
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onReviewConcept(
                          cp.id,
                          "revision",
                          "Mohon perbaiki alur konsep dan CTA."
                        )
                      }
                      className="cursor-pointer rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      Minta revisi
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onReviewConcept(
                          cp.id,
                          "brief_acc",
                          "Konsep disetujui! Gas lanjut ke produksi."
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#00338D] px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Setujui</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 02 · SEBELUM TAYANG */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900">
            02 &middot; Review Konten (Draft / Preview){" "}
            <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[11px] text-amber-800">
              {draftQueue.length}
            </span>
          </h2>
          <span className="text-[11px] text-slate-500">
            Pastikan konten siap dilihat publik
          </span>
        </div>

        {draftQueue.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-8 text-center text-xs text-slate-400">
            Belum ada link draft untuk direview.
          </div>
        ) : (
          <div className="space-y-3">
            {draftQueue.map((cp) => {
              const previewLink = cp.draftReview?.previewLink;
              return (
                <div
                  key={cp.id}
                  className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#00338D]">
                        {cp.teamName}
                      </p>
                      <h3 className="text-sm font-bold text-slate-900">
                        {cp.theme || "Tema menyusul"}
                      </h3>
                    </div>
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                      Menunggu
                    </span>
                  </div>

                  {previewLink &&
                    (isSafeHttpUrl(previewLink) ? (
                      <a
                        href={previewLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-xs font-semibold text-[#00338D] hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        <span className="break-all">{previewLink}</span>
                      </a>
                    ) : (
                      <p className="rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-xs font-medium text-slate-700 break-all">
                        {previewLink}
                      </p>
                    ))}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenWorkspace(cp)}
                      className="cursor-pointer text-xs font-semibold text-[#00338D] hover:underline"
                    >
                      Buka workspace tim &rarr;
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onReviewDraft(
                            cp.id,
                            "brief_acc",
                            "Mohon perbaiki visual/audio pada draft."
                          )
                        }
                        className="cursor-pointer rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        Minta revisi
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onReviewDraft(
                            cp.id,
                            "draft_approved",
                            "Draft disetujui BM. Silakan upload link final."
                          )
                        }
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#00338D] px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Setujui</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
