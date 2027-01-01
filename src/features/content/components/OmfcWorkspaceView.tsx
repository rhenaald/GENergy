"use client";

import { useState } from "react";
import { ArrowLeft, CheckCircle2, Users } from "lucide-react";
import { cn, formatDateID } from "@/lib/utils";
import { isSafeHttpUrl } from "@/lib/url";
import type {
  ContentBrief,
  ContentInsight,
  ContentProject,
  ContentSubmission,
  User,
} from "@/types/genbi";
import {
  CONTENT_STEPS,
  getContentStatusBadge,
  getStepIndex,
} from "../utils/content.utils";
import { OmfcPostProductionStages } from "./OmfcPostProductionStages";
import {
  OmfcPreProductionStages,
  type OmfcWorkspaceFormState,
} from "./OmfcPreProductionStages";

interface OmfcWorkspaceViewProps {
  project: ContentProject;
  users: User[];
  currentUserId: string;
  isManager: boolean;
  onBack: () => void;
  onEditTheme: (project: ContentProject) => void;
  onSubmitBrief: (
    projectId: string,
    brief: Omit<ContentBrief, "submittedAt" | "submittedBy">
  ) => void;
  onSaveAttendance: (projectId: string, presentIds: string[]) => void;
  onSubmitDraft: (projectId: string, previewLink: string) => void;
  onSubmitFinal: (
    projectId: string,
    submission: Omit<ContentSubmission, "submittedAt" | "submittedBy">
  ) => void;
  onSubmitInsight: (
    projectId: string,
    insight: Omit<ContentInsight, "submittedAt" | "submittedBy">
  ) => void;
}

export function OmfcWorkspaceView({
  project: cp,
  users,
  currentUserId,
  isManager,
  onBack,
  onEditTheme,
  onSubmitBrief,
  onSaveAttendance,
  onSubmitDraft,
  onSubmitFinal,
  onSubmitInsight,
}: OmfcWorkspaceViewProps) {
  const stepIndex = getStepIndex(cp);
  const [activeStage, setActiveStage] = useState<number>(stepIndex);
  const [conceptText, setConceptText] = useState(cp.brief?.summary ?? "");
  const [presentIds, setPresentIds] = useState<string[]>(
    cp.productionPresentIds ?? []
  );
  const [draftLink, setDraftLink] = useState(cp.draftReview?.previewLink ?? "");
  const [finalLink, setFinalLink] = useState(cp.submission?.contentLink ?? "");
  const [insightLink, setInsightLink] = useState(
    cp.insight?.screenshotLink ?? ""
  );
  const [reach, setReach] = useState(cp.insight ? String(cp.insight.reach) : "");
  const [impressions, setImpressions] = useState(
    cp.insight ? String(cp.insight.impressions) : ""
  );
  const [engagement, setEngagement] = useState(
    cp.insight ? String(cp.insight.engagement) : ""
  );
  const [notice, setNotice] = useState<string | null>(null);

  const badge = getContentStatusBadge(cp.status);
  const members = users.filter((u) => cp.memberIds.includes(u.id));
  const isMember = cp.memberIds.includes(currentUserId) || isManager;
  const formState: OmfcWorkspaceFormState = {
    conceptText,
    setConceptText,
    presentIds,
    setPresentIds,
    draftLink,
    setDraftLink,
    finalLink,
    setFinalLink,
    insightLink,
    setInsightLink,
    reach,
    setReach,
    impressions,
    setImpressions,
    engagement,
    setEngagement,
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#00338D] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Daftar Tim</span>
        </button>

        <span
          className={cn(
            "rounded-full px-3 py-1 text-[11px] font-bold",
            badge.cls
          )}
        >
          {badge.label}
        </span>
      </div>

      {/* Workspace Header + 6-Stage Interactive Stepper */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#00338D]">
              {cp.teamName}
              {cp.weekLabel ? ` · ${cp.weekLabel}` : ""}
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-slate-900">
              {cp.theme || "Tema belum ditentukan (menyusul)"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {cp.description ||
                "Ikuti 6 tahapan OMFC mulai dari konsep, produksi, review BM, hingga insight H+7."}
            </p>
          </div>
          <div className="text-left text-xs text-slate-500 sm:text-right">
            <p>
              Deadline Brief:{" "}
              <strong className="text-slate-800">
                {cp.briefDeadline ? formatDateID(cp.briefDeadline) : "Menyusul"}
              </strong>
            </p>
            <p>
              Tayang / Final:{" "}
              <strong className="text-slate-800">
                {cp.contentDeadline
                  ? formatDateID(cp.contentDeadline)
                  : "Menyusul"}
              </strong>
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {CONTENT_STEPS.map((st, idx) => {
            const num = idx + 1;
            const done = num < stepIndex || cp.status === "completed";
            const unlocked = isManager || num <= stepIndex || num === 1;
            const selected = activeStage === num;
            return (
              <button
                key={st.key}
                type="button"
                disabled={!unlocked}
                onClick={() => setActiveStage(num)}
                className={cn(
                  "flex items-center gap-2 rounded-2xl border px-3 py-2 text-left text-[11px] font-semibold transition-all",
                  selected
                    ? "border-[#00338D] bg-blue-50 text-[#00338D] ring-2 ring-[#00338D]/15"
                    : done
                    ? "border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:border-emerald-300"
                    : unlocked
                    ? "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    : "cursor-not-allowed border-slate-100 bg-[#FAFAF8] text-slate-400 opacity-70"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                    done
                      ? "bg-emerald-600 text-white"
                      : selected
                      ? "bg-[#00338D] text-white"
                      : "bg-slate-200 text-slate-500"
                  )}
                >
                  {done ? "✓" : num}
                </span>
                <span className="truncate">{st.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* 2-Column Workspace + Sticky Anggota Sidebar */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {activeStage <= 3 ? (
            <OmfcPreProductionStages
              project={cp}
              members={members}
              activeStage={activeStage as 1 | 2 | 3}
              isManager={isManager}
              isMember={isMember}
              form={formState}
              onEditTheme={onEditTheme}
              onSubmitConcept={() => {
                if (!conceptText.trim()) return;
                onSubmitBrief(cp.id, {
                  summary: conceptText.trim(),
                  targetPlatform: "Instagram Reels & Carousel",
                });
                setNotice("Konsep berhasil dikirim ke BM untuk direview.");
              }}
              onSaveAttendance={() => {
                onSaveAttendance(cp.id, presentIds);
                setNotice("Presensi produksi disimpan. Lanjut ke Review BM.");
                setActiveStage(4);
              }}
            />
          ) : (
            <OmfcPostProductionStages
              project={cp}
              activeStage={activeStage as 4 | 5 | 6}
              isMember={isMember}
              form={formState}
              onSubmitDraft={() => {
                const trimmed = draftLink.trim();
                if (!trimmed) return;
                if (!isSafeHttpUrl(trimmed)) {
                  setNotice("Link draft harus diawali http:// atau https://.");
                  return;
                }
                onSubmitDraft(cp.id, trimmed);
                setNotice("Link draft dikirim untuk review BM.");
              }}
              onSubmitFinal={() => {
                const trimmed = finalLink.trim();
                if (!trimmed) return;
                if (!isSafeHttpUrl(trimmed)) {
                  setNotice("Link final harus diawali http:// atau https://.");
                  return;
                }
                onSubmitFinal(cp.id, {
                  contentLink: trimmed,
                  caption: cp.theme || cp.teamName,
                });
                setNotice(
                  "Link post final berhasil dikirim! Jangan lupa input Insight H+7."
                );
                setActiveStage(6);
              }}
              onSubmitInsight={() => {
                const trimmedLink = insightLink.trim();
                if (trimmedLink && !isSafeHttpUrl(trimmedLink)) {
                  setNotice(
                    "Link screenshot insight harus diawali http:// atau https://."
                  );
                  return;
                }
                const reachNum = Number(reach);
                const impressionsNum = Number(impressions);
                const engagementNum = Number(engagement);
                if (
                  Number.isNaN(reachNum) ||
                  Number.isNaN(impressionsNum) ||
                  Number.isNaN(engagementNum)
                ) {
                  return;
                }
                onSubmitInsight(cp.id, {
                  screenshotLink: trimmedLink || undefined,
                  reach: Math.max(0, reachNum),
                  impressions: Math.max(0, impressionsNum),
                  engagement: Math.max(0, engagementNum),
                });
                setNotice(
                  `Insight H+7 berhasil dikirim! (+${cp.pointsReward} poin keaktifan untuk anggota tim)`
                );
              }}
            />
          )}
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-20 space-y-3 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#00338D]" />
                <h3 className="text-sm font-bold text-slate-900">
                  Anggota Kelompok
                </h3>
              </div>
              <span className="font-mono text-[11px] font-bold text-slate-500">
                {members.length} orang
              </span>
            </div>

            <div className="space-y-1.5">
              {members.map((m) => {
                const attended = presentIds.includes(m.id);
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-[#FAFAF8] px-3 py-2 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[10px] font-bold text-[#00338D]">
                        {m.avatarInitials}
                      </span>
                      <span className="truncate font-semibold text-slate-800">
                        {m.fullName}
                      </span>
                    </div>
                    {attended && (
                      <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        Hadir
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {cp.bmEvaluation && (
              <div className="border-t border-slate-100 pt-3">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Nilai BM
                </p>
                <p className="mt-1 font-mono text-xl font-extrabold text-[#00338D]">
                  {cp.bmEvaluation.finalScore}{" "}
                  <span className="font-sans text-xs font-semibold text-slate-600">
                    ({cp.bmEvaluation.predicate})
                  </span>
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
