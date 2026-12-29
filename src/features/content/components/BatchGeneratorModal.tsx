"use client";

import { useMemo, useState } from "react";
import { Shuffle, Sparkles } from "lucide-react";
import { ResponsiveModal } from "@/components/ui/skiper";
import { cn } from "@/lib/utils";
import type { Division, User } from "@/types/genbi";
import type {
  BatchBucket,
  BatchMode,
  BatchNaming,
} from "../types/content.types";
import { computeBatchBuckets } from "../utils/content.utils";

interface BatchGeneratorModalProps {
  open: boolean;
  users: User[];
  divisions: Division[];
  activeTeamByUser: Map<string, string[]>;
  pointsReward: number;
  batchPreview: BatchBucket[];
  onBatchPreviewChange: (buckets: BatchBucket[]) => void;
  onClose: () => void;
  onSaveBatch: (
    projects: {
      teamName: string;
      theme: string;
      description: string;
      memberIds: string[];
      briefDeadline?: string;
      contentDeadline?: string;
      pointsReward: number;
    }[]
  ) => void;
}

export function BatchGeneratorModal({
  open,
  users,
  divisions,
  activeTeamByUser,
  pointsReward,
  batchPreview,
  onBatchPreviewChange,
  onClose,
  onSaveBatch,
}: BatchGeneratorModalProps) {
  const [batchMode, setBatchMode] = useState<BatchMode>("team_count");
  const [batchTeamCount, setBatchTeamCount] = useState(3);
  const [batchMembersPerTeam, setBatchMembersPerTeam] = useState(10);
  const [batchPrefix, setBatchPrefix] = useState("Team");
  const [batchNaming, setBatchNaming] = useState<BatchNaming>("number");
  const [batchAnchorDivision, setBatchAnchorDivision] =
    useState("div-medinkom");
  const [batchIncludeAssigned, setBatchIncludeAssigned] = useState(false);
  const [batchBriefDeadline, setBatchBriefDeadline] = useState("");
  const [batchContentDeadline, setBatchContentDeadline] = useState("");

  const batchEligibleUsers = useMemo(
    () =>
      batchIncludeAssigned
        ? users
        : users.filter((u) => !activeTeamByUser.has(u.id)),
    [users, activeTeamByUser, batchIncludeAssigned]
  );

  const computedBatchTeamCount =
    batchMode === "team_count"
      ? Math.max(1, batchTeamCount)
      : Math.max(
          1,
          Math.ceil(
            Math.max(1, batchEligibleUsers.length) /
              Math.max(1, batchMembersPerTeam)
          )
        );

  const handleGenerate = () => {
    onBatchPreviewChange(
      computeBatchBuckets({
        eligibleUsers: batchEligibleUsers,
        teamCount: computedBatchTeamCount,
        prefix: batchPrefix,
        naming: batchNaming,
        anchorDivision: batchAnchorDivision,
      })
    );
  };

  const nonEmptyCount = batchPreview.filter(
    (b) => b.memberIds.length > 0
  ).length;

  const handleSave = () => {
    const nonEmpty = batchPreview.filter((b) => b.memberIds.length > 0);
    if (nonEmpty.length === 0) return;
    onSaveBatch(
      nonEmpty.map((b) => ({
        teamName: b.teamName.trim() || "Team Konten",
        theme: "",
        description: "",
        memberIds: b.memberIds,
        briefDeadline: batchBriefDeadline
          ? new Date(batchBriefDeadline).toISOString()
          : undefined,
        contentDeadline: batchContentDeadline
          ? new Date(batchContentDeadline).toISOString()
          : undefined,
        pointsReward: Number(pointsReward) || 20,
      }))
    );
    onBatchPreviewChange([]);
    onClose();
  };

  return (
    <ResponsiveModal
      open={open}
      onClose={onClose}
      title="Generate Banyak Team Sekaligus"
      subtitle="Bagi rata divisi inti (misal Kominfo/Medinkom) lalu sebar merata sisa anggota. Tema bisa diisi menyusul."
      size="xl"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700">
                  Mode Pembagian
                </label>
                <div className="mt-1 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setBatchMode("team_count")}
                    className={cn(
                      "rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                      batchMode === "team_count"
                        ? "bg-white text-[#00338D] shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    )}
                  >
                    Berdasarkan Jumlah Team
                  </button>
                  <button
                    type="button"
                    onClick={() => setBatchMode("per_team")}
                    className={cn(
                      "rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                      batchMode === "per_team"
                        ? "bg-white text-[#00338D] shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    )}
                  >
                    Berdasarkan Orang / Team
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">
                  {batchMode === "team_count"
                    ? "Jumlah Team"
                    : "Target Orang per Team"}
                </label>
                {batchMode === "team_count" ? (
                  <input
                    type="number"
                    min={1}
                    value={batchTeamCount}
                    onChange={(e) =>
                      setBatchTeamCount(
                        Math.max(1, Number(e.target.value) || 1)
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
                  />
                ) : (
                  <input
                    type="number"
                    min={1}
                    value={batchMembersPerTeam}
                    onChange={(e) =>
                      setBatchMembersPerTeam(
                        Math.max(1, Number(e.target.value) || 1)
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
                  />
                )}
                <p className="mt-1 text-[10px] font-medium text-slate-500">
                  Estimasi: {batchEligibleUsers.length} anggota &rarr;{" "}
                  <strong className="text-[#00338D]">
                    {computedBatchTeamCount} team
                  </strong>{" "}
                  (~
                  {Math.max(
                    1,
                    Math.round(
                      batchEligibleUsers.length / computedBatchTeamCount
                    )
                  )}{" "}
                  orang/team)
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">
                  Format Nama Team
                </label>
                <div className="mt-1 flex gap-1.5">
                  <input
                    value={batchPrefix}
                    onChange={(e) => setBatchPrefix(e.target.value)}
                    placeholder="Team"
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-[#FAFAF8] px-3 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
                  />
                  <select
                    value={batchNaming}
                    onChange={(e) =>
                      setBatchNaming(e.target.value as BatchNaming)
                    }
                    className="rounded-xl border border-slate-200 bg-[#FAFAF8] px-2.5 py-2 text-xs font-semibold text-slate-700 focus:border-[#00338D] focus:outline-none"
                  >
                    <option value="number">1, 2, 3</option>
                    <option value="alpha">A, B, C</option>
                  </select>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700">
                  Divisi Anchor (Dibagi Rata Duluan ke Setiap Team)
                </label>
                <select
                  value={batchAnchorDivision}
                  onChange={(e) => setBatchAnchorDivision(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
                >
                  <option value="none">
                    Tidak ada (Acak merata semua anggota)
                  </option>
                  {divisions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">
                  Deadline Brief (Opsional)
                </label>
                <input
                  type="date"
                  value={batchBriefDeadline}
                  onChange={(e) => setBatchBriefDeadline(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">
                  Deadline Konten (Opsional)
                </label>
                <input
                  type="date"
                  value={batchContentDeadline}
                  onChange={(e) => setBatchContentDeadline(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
                />
              </div>
              <p className="sm:col-span-2 -mt-1 text-[10px] text-slate-500">
                Kosongkan deadline jika tiap team berbeda — bisa diatur per team
                nanti lewat &ldquo;Atur Tema &amp; Deadline&rdquo;.
              </p>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={batchIncludeAssigned}
                onChange={(e) => setBatchIncludeAssigned(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#00338D]"
              />
              <span>
                Sertakan anggota di team aktif lain ({batchEligibleUsers.length}{" "}
                tersedia)
              </span>
            </label>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={batchEligibleUsers.length === 0}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#00338D]/30 bg-blue-50/70 px-4 py-2.5 text-xs font-bold text-[#00338D] transition-colors hover:bg-blue-100 disabled:opacity-50 cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>
                {batchPreview.length > 0
                  ? "Acak Ulang Pembagian"
                  : `Generate Preview (${batchEligibleUsers.length} anggota → ${computedBatchTeamCount} team)`}
              </span>
            </button>
          </div>

          <div className="lg:col-span-7">
            {batchPreview.length === 0 ? (
              <div className="flex h-full min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-[#FAFAF8] p-6 text-center">
                <Sparkles className="h-7 w-7 text-slate-300" />
                <p className="mt-2 text-xs font-bold text-slate-600">
                  Preview Pembagian Team
                </p>
                <p className="mt-1 max-w-xs text-[11px] text-slate-400">
                  Atur jumlah team atau target anggota di sebelah kiri, lalu klik
                  &ldquo;Generate Preview&rdquo; untuk melihat hasil pembagian.
                </p>
              </div>
            ) : (
              <div className="grid max-h-[380px] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                {batchPreview.map((bucket, idx) => {
                  const anchorCount =
                    batchAnchorDivision !== "none"
                      ? bucket.memberIds.filter(
                          (id) =>
                            users.find((u) => u.id === id)?.divisionId ===
                            batchAnchorDivision
                        ).length
                      : 0;
                  return (
                    <div
                      key={idx}
                      className="rounded-2xl border border-slate-200 bg-[#FAFAF8] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          value={bucket.teamName}
                          onChange={(e) =>
                            onBatchPreviewChange(
                              batchPreview.map((item, i) =>
                                i === idx
                                  ? { ...item, teamName: e.target.value }
                                  : item
                              )
                            )
                          }
                          className="w-28 rounded-lg border border-transparent bg-transparent px-1.5 py-0.5 text-xs font-bold text-[#00338D] focus:border-slate-300 focus:bg-white focus:outline-none"
                        />
                        <div className="flex items-center gap-1 text-[10px] font-semibold">
                          {batchAnchorDivision !== "none" && (
                            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[#00338D]">
                              {anchorCount} Anchor
                            </span>
                          )}
                          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-slate-700">
                            {bucket.memberIds.length} org
                          </span>
                        </div>
                      </div>

                      <div className="mt-2 flex flex-wrap gap-1">
                        {bucket.memberIds.length === 0 ? (
                          <span className="text-[11px] italic text-slate-400">
                            Tidak ada anggota tersisa
                          </span>
                        ) : (
                          bucket.memberIds.map((uid) => {
                            const u = users.find((usr) => usr.id === uid);
                            if (!u) return null;
                            const isAnchor =
                              batchAnchorDivision !== "none" &&
                              u.divisionId === batchAnchorDivision;
                            return (
                              <span
                                key={uid}
                                className={cn(
                                  "rounded-full border px-2 py-0.5 text-[10px] font-medium",
                                  isAnchor
                                    ? "border-blue-200 bg-blue-50 text-[#00338D] font-semibold"
                                    : "border-slate-200 bg-white text-slate-700"
                                )}
                              >
                                {u.fullName}
                              </span>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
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
            type="button"
            onClick={handleSave}
            disabled={nonEmptyCount === 0}
            className="rounded-full bg-[#00338D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#00266B] disabled:opacity-50 cursor-pointer"
          >
            Simpan {nonEmptyCount || ""} Team
          </button>
        </div>
      </div>
    </ResponsiveModal>
  );
}
