"use client";

import { useState } from "react";
import { ArrowRight, Copy, PencilLine } from "lucide-react";
import { ResponsiveModal } from "@/components/ui/skiper";
import { formatDateID } from "@/lib/utils";
import type { ContentProject, User } from "@/types/genbi";

interface TeamPreviewModalProps {
  project: ContentProject | null;
  users: User[];
  currentUserId: string;
  isManager: boolean;
  onClose: () => void;
  onEditTheme: (project: ContentProject) => void;
  onOpenWorkspace: (project: ContentProject) => void;
}

export function TeamPreviewModal({
  project,
  users,
  currentUserId,
  isManager,
  onClose,
  onEditTheme,
  onOpenWorkspace,
}: TeamPreviewModalProps) {
  const [copied, setCopied] = useState(false);

  const members = project
    ? users.filter((u) => project.memberIds.includes(u.id))
    : [];

  const handleCopy = async () => {
    if (!project) return;
    const names = members.map((m) => m.fullName).join(", ");
    try {
      await navigator.clipboard?.writeText(`${project.teamName}: ${names}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <ResponsiveModal
      open={Boolean(project)}
      onClose={() => {
        setCopied(false);
        onClose();
      }}
      title={project?.theme || project?.teamName || "Detail Kelompok"}
      subtitle={
        project
          ? `${project.teamName} • ${
              project.contentDeadline
                ? `Posting ${formatDateID(project.contentDeadline)}`
                : "Jadwal tayang menyusul"
            }`
          : undefined
      }
    >
      {project && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-[#FAFAF8] px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 text-[10px] font-bold text-[#00338D]">
                    {m.avatarInitials}
                  </span>
                  <span className="font-semibold text-slate-800">
                    {m.fullName}
                  </span>
                </div>
                {m.id === currentUserId && (
                  <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-[#00338D]">
                    kamu
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>{copied ? "Tersalin!" : "Salin daftar"}</span>
              </button>
              {isManager && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEditTheme(project);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#00338D] hover:text-[#00338D]"
                >
                  <PencilLine className="h-3.5 w-3.5" />
                  <span>Atur Tema</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenWorkspace(project);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#00338D] px-5 py-2 text-xs font-bold text-white hover:bg-[#00266B]"
            >
              <span>Buka alur tim</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </ResponsiveModal>
  );
}
