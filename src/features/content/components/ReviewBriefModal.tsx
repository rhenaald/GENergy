"use client";

import { CheckCircle2 } from "lucide-react";
import { ResponsiveModal } from "@/components/ui/skiper";
import type { ContentProject } from "@/types/genbi";

interface ReviewBriefModalProps {
  project: ContentProject | null;
  feedback: string;
  onFeedbackChange: (value: string) => void;
  onClose: () => void;
  onDecision: (
    projectId: string,
    decision: "brief_acc" | "revision",
    feedback: string
  ) => void;
}

export function ReviewBriefModal({
  project,
  feedback,
  onFeedbackChange,
  onClose,
  onDecision,
}: ReviewBriefModalProps) {
  return (
    <ResponsiveModal
      open={Boolean(project)}
      onClose={onClose}
      title="Review Brief Konten"
      subtitle={
        project
          ? `${project.teamName}${project.theme ? ` • ${project.theme}` : ""}`
          : undefined
      }
    >
      {project && (
        <div className="space-y-4">
          {project.brief && (
            <div className="rounded-2xl border border-slate-200 bg-[#FAFAF8] p-3.5 text-xs text-slate-700">
              <p className="font-bold text-slate-900">
                {project.brief.targetPlatform}
              </p>
              <p className="mt-1 leading-relaxed">{project.brief.summary}</p>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Catatan untuk Team
            </label>
            <textarea
              rows={3}
              value={feedback}
              onChange={(e) => onFeedbackChange(e.target.value)}
              placeholder="Catatan persetujuan atau poin revisi..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                onDecision(
                  project.id,
                  "revision",
                  feedback || "Mohon perbaiki alur visual."
                );
                onClose();
              }}
              className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              Minta Revisi
            </button>
            <button
              type="button"
              onClick={() => {
                onDecision(project.id, "brief_acc", feedback);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              ACC Brief
            </button>
          </div>
        </div>
      )}
    </ResponsiveModal>
  );
}
