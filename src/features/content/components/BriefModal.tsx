"use client";

import type { FormEvent } from "react";
import { FileUp } from "lucide-react";
import { ResponsiveModal } from "@/components/ui/skiper";
import type { ContentProject } from "@/types/genbi";

interface BriefModalProps {
  project: ContentProject | null;
  summary: string;
  platform: string;
  refLink: string;
  fileName: string;
  onSummaryChange: (value: string) => void;
  onPlatformChange: (value: string) => void;
  onRefLinkChange: (value: string) => void;
  onFileNameChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}

export function BriefModal({
  project,
  summary,
  platform,
  refLink,
  fileName,
  onSummaryChange,
  onPlatformChange,
  onRefLinkChange,
  onFileNameChange,
  onClose,
  onSubmit,
}: BriefModalProps) {
  return (
    <ResponsiveModal
      open={Boolean(project)}
      onClose={onClose}
      title={
        project?.status === "revision"
          ? "Upload Revisi Brief"
          : "Upload Brief Konten"
      }
      subtitle={
        project
          ? `${project.teamName}${project.theme ? ` • ${project.theme}` : ""}`
          : undefined
      }
    >
      {project && (
        <form onSubmit={onSubmit} className="space-y-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-700">
              Ringkasan Konsep &amp; Alur Konten
            </label>
            <textarea
              required
              rows={4}
              value={summary}
              onChange={(e) => onSummaryChange(e.target.value)}
              placeholder="Jelaskan konsep konten, alur slide/video, dan pesan utama..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2.5 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Target Platform
              </label>
              <input
                value={platform}
                onChange={(e) => onPlatformChange(e.target.value)}
                placeholder="IG Reels / Carousel"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Link Referensi (Opsional)
              </label>
              <input
                value={refLink}
                onChange={(e) => onRefLinkChange(e.target.value)}
                placeholder="https://figma.com/..."
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Lampiran File Brief (Opsional)
            </label>
            <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-[#FAFAF8] px-3.5 py-2.5 text-xs text-slate-600 hover:border-[#00338D]">
              <FileUp className="h-4 w-4 shrink-0 text-[#00338D]" />
              <span className="truncate">
                {fileName || "Pilih file brief (.pdf / .docx / gambar)"}
              </span>
              <input
                type="file"
                className="hidden"
                onChange={(e) =>
                  onFileNameChange(e.target.files?.[0]?.name ?? "")
                }
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#00338D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#00266B] cursor-pointer"
            >
              Kirim Brief ke Admin
            </button>
          </div>
        </form>
      )}
    </ResponsiveModal>
  );
}
