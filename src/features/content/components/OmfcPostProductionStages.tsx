"use client";

import { ArrowRight, ClipboardCheck, Link2, Send, TrendingUp } from "lucide-react";
import type { ContentProject } from "@/types/genbi";
import {
  OMFC_INPUT_CLS,
  type OmfcWorkspaceFormState,
} from "./OmfcPreProductionStages";

interface OmfcPostProductionStagesProps {
  project: ContentProject;
  activeStage: 4 | 5 | 6;
  isMember: boolean;
  form: OmfcWorkspaceFormState;
  onSubmitDraft: () => void;
  onSubmitFinal: () => void;
  onSubmitInsight: () => void;
}

export function OmfcPostProductionStages({
  project: cp,
  activeStage,
  isMember,
  form,
  onSubmitDraft,
  onSubmitFinal,
  onSubmitInsight,
}: OmfcPostProductionStagesProps) {
  if (activeStage === 4) {
    const draftApproved =
      cp.status === "draft_approved" ||
      cp.status === "content_submitted" ||
      cp.status === "completed";

    return (
      <div className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-slate-400">
              04
            </span>
            <ClipboardCheck className="h-4 w-4 text-[#00338D]" />
            <h3 className="text-sm font-bold text-slate-900">
              Review link konten
            </h3>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {cp.status === "review_draft"
              ? "Menunggu review"
              : draftApproved
              ? "Disetujui BM"
              : "Belum dikirim"}
          </span>
        </div>
        <p className="text-xs text-slate-500">
          Kirim link draft atau preview (Google Drive / IG) ke BM. Jangan kirim
          link final sebelum status review disetujui.
        </p>

        <div>
          <label
            htmlFor="omfc-draft-link"
            className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500"
          >
            LINK PREVIEW / DRAFT
          </label>
          <input
            id="omfc-draft-link"
            value={form.draftLink}
            onChange={(e) => form.setDraftLink(e.target.value)}
            disabled={!isMember}
            placeholder="https://drive.google.com/... atau link preview"
            className={OMFC_INPUT_CLS}
          />
        </div>

        {cp.status === "review_draft" && (
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2 text-xs font-medium text-[#00338D]">
            Terkirim — menunggu pengecekan BM.
          </div>
        )}
        {draftApproved && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
            ✓ Draft disetujui BM. Sekarang unggah link final setelah tayang.
          </div>
        )}

        {isMember && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onSubmitDraft}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#00338D] px-5 py-2 text-xs font-bold text-white hover:bg-[#00266B]"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Kirim untuk review</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  if (activeStage === 5) {
    return (
      <div className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-slate-400">
              05
            </span>
            <Link2 className="h-4 w-4 text-[#00338D]" />
            <h3 className="text-sm font-bold text-slate-900">Tautan final</h3>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {cp.submission ? "Tayang" : "Belum tayang"}
          </span>
        </div>
        <p className="text-xs text-slate-500">
          Masukkan tautan postingan Instagram final setelah konten tayang.
        </p>

        <div>
          <label
            htmlFor="omfc-final-link"
            className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500"
          >
            LINK POST INSTAGRAM
          </label>
          <input
            id="omfc-final-link"
            value={form.finalLink}
            onChange={(e) => form.setFinalLink(e.target.value)}
            disabled={!isMember}
            placeholder="https://instagram.com/p/..."
            className={OMFC_INPUT_CLS}
          />
        </div>

        {cp.submission && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
            ✓ Konten tayang · insight wajib dikirim H+7.
          </div>
        )}

        {isMember && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onSubmitFinal}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#00338D] px-5 py-2 text-xs font-bold text-white hover:bg-[#00266B]"
            >
              <span>Kirim link final</span>
              <ArrowRight className="h-3.5 w-3.5" />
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
          <span className="font-mono text-xs font-bold text-slate-400">06</span>
          <TrendingUp className="h-4 w-4 text-[#00338D]" />
          <h3 className="text-sm font-bold text-slate-900">
            Insight konten &middot; H+7
          </h3>
        </div>
        <span className="text-xs font-semibold text-slate-500">
          {cp.insight ? "Insight terkumpul" : "Menunggu H+7"}
        </span>
      </div>
      <p className="text-xs text-slate-500">
        Kumpulkan insight H+7 (Reach, Impresi, Engagement) dan link screenshot
        sebagai bahan evaluasi tim &amp; konten.
      </p>

      <div>
        <label
          htmlFor="omfc-insight-link"
          className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500"
        >
          LINK SCREENSHOT / FILE INSIGHT (OPSIONAL)
        </label>
        <input
          id="omfc-insight-link"
          value={form.insightLink}
          onChange={(e) => form.setInsightLink(e.target.value)}
          disabled={!isMember}
          placeholder="https://drive.google.com/file/d/..."
          className={OMFC_INPUT_CLS}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label
            htmlFor="omfc-reach"
            className="text-xs font-semibold text-slate-700"
          >
            Reach
          </label>
          <input
            id="omfc-reach"
            type="number"
            min={0}
            value={form.reach}
            onChange={(e) => form.setReach(e.target.value)}
            disabled={!isMember}
            placeholder="15000"
            className={OMFC_INPUT_CLS}
          />
        </div>
        <div>
          <label
            htmlFor="omfc-impressions"
            className="text-xs font-semibold text-slate-700"
          >
            Impresi
          </label>
          <input
            id="omfc-impressions"
            type="number"
            min={0}
            value={form.impressions}
            onChange={(e) => form.setImpressions(e.target.value)}
            disabled={!isMember}
            placeholder="22000"
            className={OMFC_INPUT_CLS}
          />
        </div>
        <div>
          <label
            htmlFor="omfc-engagement"
            className="text-xs font-semibold text-slate-700"
          >
            Engagement
          </label>
          <input
            id="omfc-engagement"
            type="number"
            min={0}
            value={form.engagement}
            onChange={(e) => form.setEngagement(e.target.value)}
            disabled={!isMember}
            placeholder="1400"
            className={OMFC_INPUT_CLS}
          />
        </div>
      </div>

      {cp.insight && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
          ✓ Insight H+7 terkumpul ({cp.insight.reach.toLocaleString("id-ID")}{" "}
          reach · {cp.insight.impressions.toLocaleString("id-ID")} impresi ·{" "}
          {cp.insight.engagement.toLocaleString("id-ID")} engagement).
        </div>
      )}

      {isMember && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onSubmitInsight}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#00338D] px-5 py-2 text-xs font-bold text-white hover:bg-[#00266B]"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Kirim insight</span>
          </button>
        </div>
      )}
    </div>
  );
}
