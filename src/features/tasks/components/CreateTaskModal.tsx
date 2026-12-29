"use client";

import { useState, type FormEvent } from "react";
import { ResponsiveModal } from "@/components/ui/skiper";
import type { Division } from "@/types/genbi";

interface CreateTaskModalProps {
  open: boolean;
  divisions: Division[];
  onClose: () => void;
  onCreate: (payload: {
    title: string;
    description: string;
    divisionId?: string;
    deadline: string;
    maxPoints: number;
    submissionType: "link" | "file" | "text";
  }) => void;
}

export function CreateTaskModal({
  open,
  divisions,
  onClose,
  onCreate,
}: CreateTaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [divisionId, setDivisionId] = useState("");
  const [deadline, setDeadline] = useState("2026-12-30T23:59");
  const [maxPoints, setMaxPoints] = useState(15);
  const [submissionType, setSubmissionType] = useState<"link" | "file" | "text">(
    "link"
  );

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreate({
      title,
      description,
      divisionId: divisionId || undefined,
      deadline: new Date(deadline).toISOString(),
      maxPoints: Number(maxPoints) || 10,
      submissionType,
    });
    setTitle("");
    setDescription("");
    onClose();
  };

  return (
    <ResponsiveModal
      open={open}
      onClose={onClose}
      title="Buat Tugas Baru"
      subtitle="Tambahkan tugas umum atau khusus bidang tertentu."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-slate-700">
              Judul Tugas
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Ringkasan Materi Leadership GenBI"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Target Bidang (Opsional)
            </label>
            <select
              value={divisionId}
              onChange={(e) => setDivisionId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
            >
              <option value="">Semua Anggota GenBI Unsil</option>
              {divisions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Deadline
            </label>
            <input
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Maksimal Poin
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={maxPoints}
              onChange={(e) => setMaxPoints(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Format Pengumpulan
            </label>
            <select
              value={submissionType}
              onChange={(e) =>
                setSubmissionType(e.target.value as "link" | "file" | "text")
              }
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
            >
              <option value="link">Link / URL</option>
              <option value="file">File Dokumen</option>
              <option value="text">Teks Langsung</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-slate-700">
              Instruksi Tugas
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan detail tugas dan kriteria penilaian..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            className="rounded-full bg-[#00338D] px-5 py-2 text-xs font-bold text-white hover:bg-[#E31E24] cursor-pointer"
          >
            Simpan Tugas
          </button>
        </div>
      </form>
    </ResponsiveModal>
  );
}
