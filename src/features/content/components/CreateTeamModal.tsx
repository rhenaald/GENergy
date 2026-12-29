"use client";

import { useState, type FormEvent } from "react";
import { ResponsiveModal } from "@/components/ui/skiper";
import type { Division, User } from "@/types/genbi";
import { MemberPickerPanel } from "./MemberPickerPanel";

interface CreateTeamModalProps {
  open: boolean;
  users: User[];
  divisions: Division[];
  activeTeamByUser: Map<string, string[]>;
  pointsReward: number;
  pickerNotice: string | null;
  onPointsRewardChange: (value: number) => void;
  onPickerNoticeChange: (notice: string | null) => void;
  onClose: () => void;
  onCreate: (payload: {
    teamName: string;
    theme: string;
    description: string;
    memberIds: string[];
    briefDeadline?: string;
    contentDeadline?: string;
    pointsReward: number;
  }) => void;
}

export function CreateTeamModal({
  open,
  users,
  divisions,
  activeTeamByUser,
  pointsReward,
  pickerNotice,
  onPointsRewardChange,
  onPickerNoticeChange,
  onClose,
  onCreate,
}: CreateTeamModalProps) {
  const [teamName, setTeamName] = useState("");
  const [theme, setTheme] = useState("");
  const [description, setDescription] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [briefDeadline, setBriefDeadline] = useState("2026-12-27");
  const [contentDeadline, setContentDeadline] = useState("2026-12-31");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!teamName.trim() || selectedMembers.length === 0) return;
    onCreate({
      teamName: teamName.trim(),
      theme: theme.trim(),
      description: description.trim(),
      memberIds: selectedMembers,
      briefDeadline: new Date(briefDeadline).toISOString(),
      contentDeadline: new Date(contentDeadline).toISOString(),
      pointsReward: Number(pointsReward) || 20,
    });
    setTeamName("");
    setTheme("");
    setDescription("");
    setSelectedMembers([]);
    onPickerNoticeChange(null);
    onClose();
  };

  return (
    <ResponsiveModal
      open={open}
      onClose={onClose}
      title="Bentuk Team Konten"
      subtitle="Pilih anggota team dan tenggat. Tema bisa diisi sekarang atau menyusul."
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-6 lg:content-start">
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Nama Team
              </label>
              <input
                required
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Contoh: Team Delta"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Poin Reward per Anggota
              </label>
              <input
                type="number"
                min={5}
                max={50}
                value={pointsReward}
                onChange={(e) => onPointsRewardChange(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  Tema Konten
                </label>
                <span className="text-[11px] text-slate-400">
                  Opsional (bisa menyusul)
                </span>
              </div>
              <input
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="Kosongkan jika tema akan ditambahkan menyusul..."
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700">
                Arahan / Deskripsi Tema (Opsional)
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan objektif konten dan pesan utama..."
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Deadline Brief
              </label>
              <input
                type="date"
                value={briefDeadline}
                onChange={(e) => setBriefDeadline(e.target.value)}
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
                onChange={(e) => setContentDeadline(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <MemberPickerPanel
            users={users}
            divisions={divisions}
            activeTeamByUser={activeTeamByUser}
            selectedMembers={selectedMembers}
            pickerNotice={pickerNotice}
            onSelectedMembersChange={setSelectedMembers}
            onPickerNoticeChange={onPickerNoticeChange}
          />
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
            disabled={selectedMembers.length === 0}
            className="rounded-full bg-[#00338D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#00266B] disabled:opacity-50 cursor-pointer"
          >
            Simpan Team
          </button>
        </div>
      </form>
    </ResponsiveModal>
  );
}
