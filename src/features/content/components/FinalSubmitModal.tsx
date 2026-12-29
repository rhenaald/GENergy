"use client";

import type { FormEvent } from "react";
import { FileUp, Send } from "lucide-react";
import { ResponsiveModal } from "@/components/ui/skiper";
import type { ContentProject } from "@/types/genbi";

interface FinalSubmitModalProps {
  project: ContentProject | null;
  contentLink: string;
  caption: string;
  fileName: string;
  onContentLinkChange: (value: string) => void;
  onCaptionChange: (value: string) => void;
  onFileNameChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}

export function FinalSubmitModal({
  project,
  contentLink,
  caption,
  fileName,
  onContentLinkChange,
  onCaptionChange,
  onFileNameChange,
  onClose,
  onSubmit,
}: FinalSubmitModalProps) {
  return (
    <ResponsiveModal
      open={Boolean(project)}
      onClose={onClose}
      title="Submit Hasil Konten"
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
              Link Hasil Konten
            </label>
            <input
              required
              value={contentLink}
              onChange={(e) => onContentLinkChange(e.target.value)}
              placeholder="https://drive.google.com/... atau link IG/TikTok"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Caption Publikasi
            </label>
            <textarea
              rows={3}
              value={caption}
              onChange={(e) => onCaptionChange(e.target.value)}
              placeholder="Tulis caption atau catatan publikasi..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Lampiran File Konten (Opsional)
            </label>
            <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-[#FAFAF8] px-3.5 py-2.5 text-xs text-slate-600 hover:border-emerald-600">
              <FileUp className="h-4 w-4 shrink-0 text-emerald-600" />
              <span className="truncate">
                {fileName || "Upload file konten (opsional)"}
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
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              Kirim Konten
            </button>
          </div>
        </form>
      )}
    </ResponsiveModal>
  );
}
