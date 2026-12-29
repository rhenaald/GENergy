"use client";

import type { FormEvent } from "react";
import { ResponsiveModal } from "@/components/ui/skiper";
import type { ContentProject } from "@/types/genbi";

interface ThemeDeadlineModalProps {
  project: ContentProject | null;
  themeText: string;
  themeDesc: string;
  briefDeadline: string;
  contentDeadline: string;
  onThemeTextChange: (value: string) => void;
  onThemeDescChange: (value: string) => void;
  onBriefDeadlineChange: (value: string) => void;
  onContentDeadlineChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}

export function ThemeDeadlineModal({
  project,
  themeText,
  themeDesc,
  briefDeadline,
  contentDeadline,
  onThemeTextChange,
  onThemeDescChange,
  onBriefDeadlineChange,
  onContentDeadlineChange,
  onClose,
  onSubmit,
}: ThemeDeadlineModalProps) {
  return (
    <ResponsiveModal
      open={Boolean(project)}
      onClose={onClose}
      title="Atur Tema & Deadline"
      subtitle={project ? project.teamName : undefined}
    >
      {project && (
        <form onSubmit={onSubmit} className="space-y-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-700">
              Tema Konten (Opsional)
            </label>
            <input
              value={themeText}
              onChange={(e) => onThemeTextChange(e.target.value)}
              placeholder="Contoh: Edukasi QRIS Lintas Negara"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Arahan / Deskripsi Tema (Opsional)
            </label>
            <textarea
              rows={3}
              value={themeDesc}
              onChange={(e) => onThemeDescChange(e.target.value)}
              placeholder="Jelaskan objektif konten dan pesan utama..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Deadline Brief
              </label>
              <input
                type="date"
                value={briefDeadline}
                onChange={(e) => onBriefDeadlineChange(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Deadline Konten Final
              </label>
              <input
                type="date"
                value={contentDeadline}
                onChange={(e) => onContentDeadlineChange(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>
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
              Simpan Perubahan
            </button>
          </div>
        </form>
      )}
    </ResponsiveModal>
  );
}
