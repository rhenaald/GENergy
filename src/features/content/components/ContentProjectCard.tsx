"use client";

import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileUp,
  Film,
  PencilLine,
  Send,
  Sparkles,
  Users,
} from "lucide-react";
import { cn, formatDateID } from "@/lib/utils";
import type { ContentProject, User } from "@/types/genbi";
import {
  CONTENT_STEPS,
  getContentStatusBadge,
  getStepIndex,
} from "../utils/content.utils";

interface ContentProjectCardProps {
  project: ContentProject;
  members: User[];
  currentUserId: string;
  isManager: boolean;
  onEditTheme: (project: ContentProject) => void;
  onOpenBrief: (project: ContentProject) => void;
  onOpenReview: (project: ContentProject) => void;
  onOpenFinalSubmit: (project: ContentProject) => void;
  onComplete: (projectId: string) => void;
}

export function ContentProjectCard({
  project: cp,
  members,
  currentUserId,
  isManager,
  onEditTheme,
  onOpenBrief,
  onOpenReview,
  onOpenFinalSubmit,
  onComplete,
}: ContentProjectCardProps) {
  const badge = getContentStatusBadge(cp.status);
  const stepIndex = getStepIndex(cp.status);
  const isMember = cp.memberIds.includes(currentUserId);
  const hasTheme = Boolean(cp.theme && cp.theme.trim().length > 0);
  const canSubmitBrief =
    (isMember || isManager) &&
    (cp.status === "draft_brief" || cp.status === "revision");
  const canSubmitFinal = (isMember || isManager) && cp.status === "brief_acc";
  const canReviewBrief = isManager && cp.status === "review_brief";
  const canComplete = isManager && cp.status === "content_submitted";
  const hasActions =
    canSubmitBrief || canSubmitFinal || canReviewBrief || canComplete;

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs transition-colors hover:border-slate-300">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#00338D]">
            <Film className="h-3 w-3" />
            {cp.teamName}
          </span>
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
              badge.cls
            )}
          >
            {badge.label}
          </span>
        </div>

        <span className="font-mono text-xs font-bold text-[#00338D]">
          +{cp.pointsReward} pts
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          {hasTheme ? (
            <h3 className="text-base font-bold text-slate-900 sm:text-lg">
              {cp.theme}
            </h3>
          ) : (
            <h3 className="text-base font-semibold italic text-slate-400 sm:text-lg">
              Tema belum ditentukan (menyusul)
            </h3>
          )}
          {cp.description && (
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {cp.description}
            </p>
          )}
        </div>

        {isManager && cp.status !== "completed" && (
          <button
            type="button"
            onClick={() => onEditTheme(cp)}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-[#FAFAF8] px-3 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#00338D] hover:text-[#00338D] cursor-pointer"
          >
            <PencilLine className="h-3 w-3" />
            {hasTheme ? "Ubah Tema & Deadline" : "Atur Tema & Deadline"}
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-3 border-y border-slate-100 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <Users className="mr-0.5 h-3.5 w-3.5 text-slate-400" />
          {members.map((m) => (
            <span
              key={m.id}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                m.id === currentUserId
                  ? "border-blue-200 bg-blue-50 text-[#00338D] font-semibold"
                  : "border-slate-200 bg-[#FAFAF8] text-slate-700"
              )}
            >
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white text-[9px] font-bold text-slate-600">
                {m.avatarInitials}
              </span>
              {m.fullName}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            Brief:{" "}
            <strong className="text-slate-700">
              {cp.briefDeadline ? formatDateID(cp.briefDeadline) : "Menyusul"}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1">
            Konten:{" "}
            <strong className="text-slate-700">
              {cp.contentDeadline ? formatDateID(cp.contentDeadline) : "Menyusul"}
            </strong>
          </span>
        </div>
      </div>

      {/* 4-Stage Stepper */}
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {CONTENT_STEPS.map((st, idx) => {
          const stepNum = idx + 1;
          const done = stepNum < stepIndex || cp.status === "completed";
          const current = stepNum === stepIndex && cp.status !== "completed";
          return (
            <div
              key={st.key}
              className={cn(
                "flex items-center gap-2 rounded-2xl border px-3 py-2 text-[11px] font-semibold transition-colors",
                done
                  ? "border-emerald-200 bg-emerald-50/70 text-emerald-800"
                  : current
                  ? "border-blue-200 bg-blue-50/80 text-[#00338D]"
                  : "border-slate-100 bg-[#FAFAF8] text-slate-400"
              )}
            >
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                  done
                    ? "bg-emerald-600 text-white"
                    : current
                    ? "bg-[#00338D] text-white"
                    : "bg-slate-200 text-slate-500"
                )}
              >
                {done ? "✓" : stepNum}
              </span>
              <span className="truncate">{st.label}</span>
            </div>
          );
        })}
      </div>

      {cp.brief && (
        <div className="mt-4 rounded-2xl border border-slate-200/80 bg-[#FAFAF8] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-slate-800">
              Brief Konten &bull; {cp.brief.targetPlatform}
            </p>
            {cp.brief.fileName && (
              <span className="font-mono text-[11px] text-slate-500">
                {cp.brief.fileName}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
            {cp.brief.summary}
          </p>
          {cp.brief.refLink && (
            <a
              href={cp.brief.refLink}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#00338D] hover:underline"
            >
              <ExternalLink className="h-3 w-3" />
              Referensi Brief
            </a>
          )}
        </div>
      )}

      {cp.adminFeedback && (
        <div
          className={cn(
            "mt-3 flex items-start gap-2 rounded-2xl border p-3.5 text-xs",
            cp.status === "revision"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          )}
        >
          {cp.status === "revision" ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <div>
            <p className="font-bold">Catatan Admin:</p>
            <p className="mt-0.5">{cp.adminFeedback}</p>
          </div>
        </div>
      )}

      {cp.submission && (
        <div className="mt-3 rounded-2xl border border-blue-200 bg-blue-50/50 p-4">
          <p className="text-xs font-bold text-[#00338D]">Hasil Konten Final</p>
          {cp.submission.caption && (
            <p className="mt-1 text-xs text-slate-700">
              {cp.submission.caption}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <a
              href={cp.submission.contentLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#00338D] hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              {cp.submission.contentLink}
            </a>
            {cp.submission.fileName && (
              <span className="font-mono text-[11px] text-slate-500">
                {cp.submission.fileName}
              </span>
            )}
          </div>
        </div>
      )}

      {hasActions && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          {canSubmitBrief && (
            <button
              type="button"
              onClick={() => onOpenBrief(cp)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#00338D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00266B] cursor-pointer"
            >
              <FileUp className="h-3.5 w-3.5" />
              {cp.status === "revision"
                ? "Upload Revisi Brief"
                : "Upload Brief Konten"}
            </button>
          )}

          {canReviewBrief && (
            <button
              type="button"
              onClick={() => onOpenReview(cp)}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-600 cursor-pointer"
            >
              Review &amp; ACC Brief
            </button>
          )}

          {canSubmitFinal && (
            <button
              type="button"
              onClick={() => onOpenFinalSubmit(cp)}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              Submit Konten Final
            </button>
          )}

          {canComplete && (
            <button
              type="button"
              onClick={() => onComplete(cp.id)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#00338D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00266B] cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Tandai Selesai (+{cp.pointsReward} Poin)
            </button>
          )}
        </div>
      )}
    </div>
  );
}
