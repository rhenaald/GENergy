"use client";

import {
  ArrowRight,
  Check,
  FileUp,
  PencilLine,
  Send,
  Sparkles,
  Video,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ContentProject, User } from "@/types/genbi";

export interface OmfcWorkspaceFormState {
  conceptText: string;
  setConceptText: (v: string) => void;
  presentIds: string[];
  setPresentIds: (fn: (prev: string[]) => string[]) => void;
  draftLink: string;
  setDraftLink: (v: string) => void;
  finalLink: string;
  setFinalLink: (v: string) => void;
  insightLink: string;
  setInsightLink: (v: string) => void;
  reach: string;
  setReach: (v: string) => void;
  impressions: string;
  setImpressions: (v: string) => void;
  engagement: string;
  setEngagement: (v: string) => void;
}

export const OMFC_INPUT_CLS =
  "mt-1.5 w-full rounded-2xl border border-slate-200 bg-[#FAFAF8] px-4 py-2.5 text-xs text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none disabled:opacity-60";

interface OmfcPreProductionStagesProps {
  project: ContentProject;
  members: User[];
  activeStage: 1 | 2 | 3;
  isManager: boolean;
  isMember: boolean;
  form: OmfcWorkspaceFormState;
  onEditTheme: (project: ContentProject) => void;
  onSubmitConcept: () => void;
  onSaveAttendance: () => void;
}

export function OmfcPreProductionStages({
  project: cp,
  members,
  activeStage,
  isManager,
  isMember,
  form,
  onEditTheme,
  onSubmitConcept,
  onSaveAttendance,
}: OmfcPreProductionStagesProps) {
  if (activeStage === 1) {
    return (
      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-slate-400">
              01
            </span>
            <Sparkles className="h-4 w-4 text-[#00338D]" />
            <h3 className="text-sm font-bold text-slate-900">
              Tema umum &amp; rincian
            </h3>
          </div>
          {isManager && (
            <button
              type="button"
              onClick={() => onEditTheme(cp)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-[#FAFAF8] px-3 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#00338D] hover:text-[#00338D]"
            >
              <PencilLine className="h-3 w-3" />
              <span>Atur Tema &amp; Deadline</span>
            </button>
          )}
        </div>

        <div className="mt-4 rounded-2xl border border-slate-100 bg-[#FAFAF8] p-4">
          <p className="text-base font-bold text-slate-900">
            {cp.theme || "Tema belum ditetapkan"}
          </p>
          {cp.description && (
            <p className="mt-1 text-xs text-slate-600">{cp.description}</p>
          )}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {members.map((m) => (
              <span
                key={m.id}
                className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
              >
                {m.fullName}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeStage === 2) {
    const conceptApproved =
      cp.status === "brief_acc" ||
      cp.status === "review_draft" ||
      cp.status === "draft_approved" ||
      cp.status === "content_submitted" ||
      cp.status === "completed";

    return (
      <div className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-slate-400">
              02
            </span>
            <FileUp className="h-4 w-4 text-[#00338D]" />
            <h3 className="text-sm font-bold text-slate-900">
              Konsep &amp; brief
            </h3>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {cp.status === "draft_brief"
              ? "Belum dikirim"
              : cp.status === "review_brief"
              ? "Menunggu BM"
              : cp.status === "revision"
              ? "Perlu revisi"
              : "Disetujui"}
          </span>
        </div>
        <p className="text-xs text-slate-500">
          Ceritakan ide, format konten, hook, dan sumber yang akan dipakai. BM
          akan mengecek arah konsep sebelum produksi.
        </p>

        <div>
          <label
            htmlFor="omfc-concept-input"
            className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500"
          >
            IDE KONTEN TIM
          </label>
          <textarea
            id="omfc-concept-input"
            rows={3}
            value={form.conceptText}
            onChange={(e) => form.setConceptText(e.target.value)}
            disabled={!isMember}
            placeholder="Contoh: Reels 30 detik tentang cara BI menjaga kestabilan rupiah — mulai dari hook, urutan cerita, hingga CTA..."
            className={OMFC_INPUT_CLS}
          />
        </div>

        {cp.status === "review_brief" && (
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2 text-xs font-medium text-[#00338D]">
            Konsep terkirim — menunggu BM memberi keputusan.
          </div>
        )}
        {cp.status === "revision" && cp.adminFeedback && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-800">
            Catatan revisi BM: {cp.adminFeedback}
          </div>
        )}
        {conceptApproved && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
            ✓ Konsep disetujui. Gas lanjut ke produksi!
          </div>
        )}

        {isMember && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onSubmitConcept}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#00338D] px-5 py-2 text-xs font-bold text-white hover:bg-[#00266B]"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Kirim konsep</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-slate-400">03</span>
          <Video className="h-4 w-4 text-[#00338D]" />
          <h3 className="text-sm font-bold text-slate-900">
            Produksi &amp; presensi
          </h3>
        </div>
        <span className="text-xs font-semibold text-slate-500">
          {form.presentIds.length}/{members.length} hadir
        </span>
      </div>
      <p className="text-xs text-slate-500">
        Siapa yang hadir saat produksi? Pilih anggota yang terlibat.
      </p>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {members.map((m) => {
          const checked = form.presentIds.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              disabled={!isMember}
              onClick={() =>
                form.setPresentIds((prev) =>
                  prev.includes(m.id)
                    ? prev.filter((id) => id !== m.id)
                    : [...prev, m.id]
                )
              }
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left text-xs transition-colors disabled:cursor-default disabled:opacity-70",
                checked
                  ? "border-[#00338D] bg-blue-50/70 font-semibold text-[#00338D]"
                  : "border-slate-200 bg-[#FAFAF8] text-slate-700"
              )}
            >
              <span
                className={cn(
                  "flex h-4 w-4 shrink-0 items-center justify-center rounded-md border",
                  checked
                    ? "border-[#00338D] bg-[#00338D] text-white"
                    : "border-slate-300 bg-white"
                )}
              >
                {checked && <Check className="h-3 w-3" />}
              </span>
              <span className="truncate">{m.fullName}</span>
            </button>
          );
        })}
      </div>

      {isMember && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onSaveAttendance}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#00338D] px-5 py-2 text-xs font-bold text-white hover:bg-[#00266B]"
          >
            <span>Simpan presensi &amp; lanjut</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
