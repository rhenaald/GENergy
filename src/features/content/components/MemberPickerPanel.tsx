"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, Scale, Search, Shuffle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Division, User } from "@/types/genbi";
import { shuffleArray } from "../utils/content.utils";

interface MemberPickerPanelProps {
  users: User[];
  divisions: Division[];
  activeTeamByUser: Map<string, string[]>;
  selectedMembers: string[];
  pickerNotice: string | null;
  onSelectedMembersChange: (members: string[]) => void;
  onPickerNoticeChange: (notice: string | null) => void;
}

export function MemberPickerPanel({
  users,
  divisions,
  activeTeamByUser,
  selectedMembers,
  pickerNotice,
  onSelectedMembersChange,
  onPickerNoticeChange,
}: MemberPickerPanelProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [randomCount, setRandomCount] = useState(2);
  const [distributeDivision, setDistributeDivision] = useState<string>("all");

  const unassignedUsers = useMemo(
    () =>
      users.filter(
        (u) => !selectedMembers.includes(u.id) && !activeTeamByUser.has(u.id)
      ),
    [users, selectedMembers, activeTeamByUser]
  );

  const searchedUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => {
      const divName =
        divisions.find((d) => d.id === u.divisionId)?.name ?? "";
      return (
        u.fullName.toLowerCase().includes(q) ||
        divName.toLowerCase().includes(q)
      );
    });
  }, [users, divisions, search]);

  const toggleMember = (id: string) => {
    onSelectedMembersChange(
      selectedMembers.includes(id)
        ? selectedMembers.filter((m) => m !== id)
        : [...selectedMembers, id]
    );
    onPickerNoticeChange(null);
  };

  const handleRandomPick = () => {
    if (unassignedUsers.length === 0) {
      onPickerNoticeChange(
        "Semua anggota sudah terpilih atau tergabung di team aktif."
      );
      return;
    }
    const count = Math.max(1, Math.min(randomCount, unassignedUsers.length));
    const picked = shuffleArray(unassignedUsers)
      .slice(0, count)
      .map((u) => u.id);
    onSelectedMembersChange([...selectedMembers, ...picked]);
    onPickerNoticeChange(
      `${picked.length} anggota acak ditambahkan dari ${unassignedUsers.length} yang belum masuk team.`
    );
  };

  const handleDistributeByDivision = () => {
    if (distributeDivision === "all") {
      const pickedIds: string[] = [];
      divisions.forEach((div) => {
        const pool = unassignedUsers.filter((u) => u.divisionId === div.id);
        if (pool.length > 0) pickedIds.push(shuffleArray(pool)[0].id);
      });
      if (pickedIds.length === 0) {
        onPickerNoticeChange(
          "Tidak ada anggota yang belum masuk team di tiap divisi."
        );
        return;
      }
      onSelectedMembersChange([...selectedMembers, ...pickedIds]);
      onPickerNoticeChange(
        `${pickedIds.length} anggota dipilih merata (1 per divisi dari yang belum masuk team).`
      );
      return;
    }

    const divPool = unassignedUsers.filter(
      (u) => u.divisionId === distributeDivision
    );
    const divName =
      divisions.find((d) => d.id === distributeDivision)?.name ?? "Divisi";
    if (divPool.length === 0) {
      onPickerNoticeChange(
        `Semua anggota ${divName} sudah terpilih atau masuk team aktif.`
      );
      return;
    }
    const picked = shuffleArray(divPool)[0];
    onSelectedMembersChange([...selectedMembers, picked.id]);
    onPickerNoticeChange(
      `+1 anggota dari ${divName} ditambahkan (${picked.fullName}).`
    );
  };

  return (
    <div className="space-y-2.5 lg:col-span-6">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-700">
          Pilih Anggota Team ({selectedMembers.length} dipilih)
        </label>
        {selectedMembers.length > 0 && (
          <button
            type="button"
            onClick={() => {
              onSelectedMembersChange([]);
              onPickerNoticeChange(null);
            }}
            className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
          >
            Reset Pilihan
          </button>
        )}
      </div>

      {selectedMembers.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedMembers.map((id) => {
            const u = users.find((usr) => usr.id === id);
            if (!u) return null;
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#00338D]"
              >
                {u.fullName}
                <button
                  type="button"
                  onClick={() => toggleMember(id)}
                  aria-label={`Hapus ${u.fullName}`}
                  className="rounded-full p-0.5 hover:bg-blue-100 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}

      <div className="relative">
        <button
          type="button"
          onClick={() => setDropdownOpen((v) => !v)}
          className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2.5 text-left text-xs text-slate-700 transition-colors hover:border-[#00338D] cursor-pointer"
        >
          <span className="truncate">
            {selectedMembers.length === 0
              ? "Cari & pilih anggota team..."
              : `${selectedMembers.length} anggota dipilih — klik untuk tambah/ubah`}
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-slate-400 transition-transform",
              dropdownOpen && "rotate-180"
            )}
          />
        </button>

        {dropdownOpen && (
          <div className="mt-1.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
            <div className="relative mb-2">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama atau divisi..."
                className="w-full rounded-xl border border-slate-200 bg-[#FAFAF8] py-1.5 pr-3 pl-8 text-xs focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
              {searchedUsers.length === 0 ? (
                <p className="py-3 text-center text-xs text-slate-400">
                  Anggota tidak ditemukan.
                </p>
              ) : (
                searchedUsers.map((u) => {
                  const selected = selectedMembers.includes(u.id);
                  const divName =
                    divisions.find((d) => d.id === u.divisionId)?.name ?? "";
                  const activeTeams = activeTeamByUser.get(u.id);
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => toggleMember(u.id)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors cursor-pointer",
                        selected
                          ? "bg-blue-50 text-[#00338D]"
                          : "hover:bg-slate-50 text-slate-700"
                      )}
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{u.fullName}</p>
                        <p className="truncate text-[10px] text-slate-500">
                          {divName}
                          {activeTeams && activeTeams.length > 0
                            ? ` • Sudah di ${activeTeams.join(", ")}`
                            : " • Belum masuk team"}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                          selected
                            ? "border-[#00338D] bg-[#00338D] text-white"
                            : "border-slate-300 bg-white"
                        )}
                      >
                        {selected && <Check className="h-3 w-3" />}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-[#FAFAF8] p-3 space-y-2.5">
        <span className="text-[11px] font-semibold text-slate-600">
          Bantuan Pilih Otomatis ({unassignedUsers.length} belum masuk team)
        </span>

        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min={1}
              value={randomCount}
              onChange={(e) =>
                setRandomCount(Math.max(1, Number(e.target.value) || 1))
              }
              aria-label="Jumlah anggota acak"
              className="w-14 shrink-0 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-center text-xs font-semibold text-slate-800 focus:border-[#00338D] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleRandomPick}
              className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#00338D] hover:text-[#00338D] cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5 shrink-0 text-[#00338D]" />
              <span>Acak Belum Terpilih</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <select
              value={distributeDivision}
              onChange={(e) => setDistributeDivision(e.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#00338D] focus:outline-none"
            >
              <option value="all">Semua Divisi (1/divisi)</option>
              {divisions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleDistributeByDivision}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#00338D] hover:text-[#00338D] cursor-pointer"
            >
              <Scale className="h-3.5 w-3.5 shrink-0 text-[#00338D]" />
              <span>
                {distributeDivision === "all" ? "1 / Divisi" : "+1 dari Biro"}
              </span>
            </button>
          </div>
        </div>

        {pickerNotice && (
          <p className="text-[11px] font-medium text-[#00338D]">
            {pickerNotice}
          </p>
        )}
      </div>
    </div>
  );
}
