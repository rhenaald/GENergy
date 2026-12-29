"use client";

import { useState, type FormEvent } from "react";
import { FileUp, Send } from "lucide-react";
import { ResponsiveModal } from "@/components/ui/skiper";
import type { Task } from "@/types/genbi";

interface SubmitTaskModalProps {
  task: Task | null;
  onClose: () => void;
  onSubmit: (payload: {
    taskId: string;
    content: string;
    fileName?: string;
  }) => void;
}

export function SubmitTaskModal({
  task,
  onClose,
  onSubmit,
}: SubmitTaskModalProps) {
  const [subContent, setSubContent] = useState("");
  const [subFile, setSubFile] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!task || (!subContent.trim() && !subFile)) return;
    onSubmit({
      taskId: task.id,
      content: subContent || "Terlampir file tugas",
      fileName: subFile || undefined,
    });
    setSubContent("");
    setSubFile("");
    onClose();
  };

  return (
    <ResponsiveModal
      open={Boolean(task)}
      onClose={onClose}
      title="Pengumpulan Tugas"
      subtitle={task?.title}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-slate-700">
            {task?.submissionType === "link"
              ? "Link Hasil Tugas (Google Drive / Docs)"
              : "Jawaban Tugas"}
          </label>
          <textarea
            rows={3}
            required
            value={subContent}
            onChange={(e) => setSubContent(e.target.value)}
            placeholder={
              task?.submissionType === "link"
                ? "Tempel link Google Drive / Docs..."
                : "Tulis jawaban Anda..."
            }
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2.5 text-xs text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700">
            Lampiran File (Opsional)
          </label>
          <label className="mt-1.5 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-[#FAFAF8] px-3.5 py-2.5 text-xs text-slate-600 hover:border-[#00338D]">
            <FileUp className="h-4 w-4 shrink-0 text-[#00338D]" />
            <span className="truncate">
              {subFile || "Pilih file dokumen / PDF"}
            </span>
            <input
              type="file"
              className="hidden"
              onChange={(e) => setSubFile(e.target.files?.[0]?.name ?? "")}
            />
          </label>
        </div>

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#00338D] py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#E31E24] cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Kirim Tugas</span>
          </button>
        </div>
      </form>
    </ResponsiveModal>
  );
}
