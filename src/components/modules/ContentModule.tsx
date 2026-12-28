"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  FileUp,
  Film,
  PencilLine,
  Plus,
  Scale,
  Search,
  Send,
  Shuffle,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useGenbi } from "@/context/GenbiContext";
import { ResponsiveModal } from "@/components/ui/skiper";
import {
  canManageContent,
  canViewContentProject,
  cn,
  formatDateID,
} from "@/lib/utils";
import { ContentProject, ContentStatus } from "@/types/genbi";

type ContentFilter = "all" | "mine" | "needs_review";

const STEPS: { key: string; label: string }[] = [
  { key: "team", label: "Team & Tema" },
  { key: "brief", label: "Upload Brief" },
  { key: "acc", label: "ACC Admin" },
  { key: "content", label: "Submit Konten" },
];

function getStepIndex(status: ContentStatus): number {
  switch (status) {
    case "draft_brief":
    case "revision":
      return 1;
    case "review_brief":
      return 2;
    case "brief_acc":
      return 3;
    case "content_submitted":
    case "completed":
      return 4;
  }
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function ContentModule() {
  const {
    state,
    currentUser,
    createContentProject,
    createContentProjectsBatch,
    updateContentTheme,
    submitContentBrief,
    reviewContentBrief,
    submitFinalContent,
    completeContentProject,
  } = useGenbi();

  const isManager = canManageContent(currentUser);

  const [filter, setFilter] = useState<ContentFilter>("all");
  const [showCreate, setShowCreate] = useState(false);
  const [showBatch, setShowBatch] = useState(false);

  // Batch Generator Form
  const [batchMode, setBatchMode] = useState<"team_count" | "per_team">("team_count");
  const [batchTeamCount, setBatchTeamCount] = useState(3);
  const [batchMembersPerTeam, setBatchMembersPerTeam] = useState(10);
  const [batchPrefix, setBatchPrefix] = useState("Team");
  const [batchNaming, setBatchNaming] = useState<"number" | "alpha">("number");
  const [batchAnchorDivision, setBatchAnchorDivision] = useState("div-medinkom");
  const [batchIncludeAssigned, setBatchIncludeAssigned] = useState(false);
  const [batchBriefDeadline, setBatchBriefDeadline] = useState("");
  const [batchContentDeadline, setBatchContentDeadline] = useState("");
  const [batchPreview, setBatchPreview] = useState<
    { teamName: string; memberIds: string[] }[]
  >([]);

  // Create Project Form
  const [teamName, setTeamName] = useState("");
  const [theme, setTheme] = useState("");
  const [description, setDescription] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [briefDeadline, setBriefDeadline] = useState("2026-12-27");
  const [contentDeadline, setContentDeadline] = useState("2026-12-31");
  const [pointsReward, setPointsReward] = useState(20);

  // Searchable Member Dropdown + Auto-Pick
  const [memberDropdownOpen, setMemberDropdownOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [randomCount, setRandomCount] = useState(2);
  const [distributeDivision, setDistributeDivision] = useState<string>("all");
  const [pickerNotice, setPickerNotice] = useState<string | null>(null);

  // Edit / Set Theme & Deadline Modal
  const [openThemeId, setOpenThemeId] = useState<string | null>(null);
  const [editThemeText, setEditThemeText] = useState("");
  const [editThemeDesc, setEditThemeDesc] = useState("");
  const [editBriefDeadline, setEditBriefDeadline] = useState("");
  const [editContentDeadline, setEditContentDeadline] = useState("");

  // Active brief/content/review modals
  const [openBriefId, setOpenBriefId] = useState<string | null>(null);
  const [briefSummary, setBriefSummary] = useState("");
  const [briefPlatform, setBriefPlatform] = useState("Instagram Reels & Carousel");
  const [briefRef, setBriefRef] = useState("");
  const [briefFile, setBriefFile] = useState("");

  const [openReviewId, setOpenReviewId] = useState<string | null>(null);
  const [reviewFeedback, setReviewFeedback] = useState("");

  const [openContentId, setOpenContentId] = useState<string | null>(null);
  const [contentLink, setContentLink] = useState("");
  const [contentCaption, setContentCaption] = useState("");
  const [contentFile, setContentFile] = useState("");

  const visibleProjects = state.contentProjects.filter((cp) =>
    canViewContentProject(cp, currentUser)
  );

  const filteredProjects = visibleProjects.filter((cp) => {
    if (!isManager) return true;
    if (filter === "mine") return cp.memberIds.includes(currentUser.id);
    if (filter === "needs_review")
      return cp.status === "review_brief" || cp.status === "content_submitted";
    return true;
  });

  // Map userId -> active team names (for "yang belum kepilih aja")
  const activeTeamByUser = useMemo(() => {
    const map = new Map<string, string[]>();
    state.contentProjects
      .filter((cp) => cp.status !== "completed")
      .forEach((cp) => {
        cp.memberIds.forEach((uid) => {
          map.set(uid, [...(map.get(uid) ?? []), cp.teamName]);
        });
      });
    return map;
  }, [state.contentProjects]);

  const unassignedUsers = useMemo(
    () =>
      state.users.filter(
        (u) => !selectedMembers.includes(u.id) && !activeTeamByUser.has(u.id)
      ),
    [state.users, selectedMembers, activeTeamByUser]
  );

  const searchedUsers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return state.users;
    return state.users.filter((u) => {
      const divName =
        state.divisions.find((d) => d.id === u.divisionId)?.name ?? "";
      return (
        u.fullName.toLowerCase().includes(q) ||
        divName.toLowerCase().includes(q)
      );
    });
  }, [state.users, state.divisions, memberSearch]);

  const activeThemeProject =
    state.contentProjects.find((cp) => cp.id === openThemeId) ?? null;
  const activeBriefProject =
    state.contentProjects.find((cp) => cp.id === openBriefId) ?? null;
  const activeReviewProject =
    state.contentProjects.find((cp) => cp.id === openReviewId) ?? null;
  const activeContentProject =
    state.contentProjects.find((cp) => cp.id === openContentId) ?? null;

  const toggleMember = (id: string) => {
    setSelectedMembers((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
    setPickerNotice(null);
  };

  const handleRandomPick = () => {
    if (unassignedUsers.length === 0) {
      setPickerNotice("Semua anggota sudah terpilih atau tergabung di team aktif.");
      return;
    }
    const count = Math.max(1, Math.min(randomCount, unassignedUsers.length));
    const picked = shuffleArray(unassignedUsers)
      .slice(0, count)
      .map((u) => u.id);
    setSelectedMembers((prev) => [...prev, ...picked]);
    setPickerNotice(
      `${picked.length} anggota acak ditambahkan dari ${unassignedUsers.length} yang belum masuk team.`
    );
  };

  const handleDistributeByDivision = () => {
    if (distributeDivision === "all") {
      // Pick 1 unassigned member per division for balanced cross-division team
      const pickedIds: string[] = [];
      state.divisions.forEach((div) => {
        const pool = unassignedUsers.filter((u) => u.divisionId === div.id);
        if (pool.length > 0) {
          const chosen = shuffleArray(pool)[0];
          pickedIds.push(chosen.id);
        }
      });
      if (pickedIds.length === 0) {
        setPickerNotice(
          "Tidak ada anggota yang belum masuk team di tiap divisi."
        );
        return;
      }
      setSelectedMembers((prev) => [...prev, ...pickedIds]);
      setPickerNotice(
        `${pickedIds.length} anggota dipilih merata (1 per divisi dari yang belum masuk team).`
      );
      return;
    }

    // Specific division: pick 1 unassigned member from that biro
    const divPool = unassignedUsers.filter(
      (u) => u.divisionId === distributeDivision
    );
    const divName =
      state.divisions.find((d) => d.id === distributeDivision)?.name ?? "Divisi";

    if (divPool.length === 0) {
      setPickerNotice(
        `Semua anggota ${divName} sudah terpilih atau masuk team aktif.`
      );
      return;
    }

    const picked = shuffleArray(divPool)[0];
    setSelectedMembers((prev) => [...prev, picked.id]);
    setPickerNotice(
      `+1 anggota dari ${divName} ditambahkan (${picked.fullName}).`
    );
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim() || selectedMembers.length === 0) return;
    createContentProject({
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
    setMemberSearch("");
    setMemberDropdownOpen(false);
    setPickerNotice(null);
    setShowCreate(false);
  };

  const batchEligibleUsers = useMemo(
    () =>
      batchIncludeAssigned
        ? state.users
        : state.users.filter((u) => !activeTeamByUser.has(u.id)),
    [state.users, activeTeamByUser, batchIncludeAssigned]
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

  const generateBatchPreview = () => {
    const count = computedBatchTeamCount;
    const prefix = batchPrefix.trim() || "Team";
    const buckets: { teamName: string; memberIds: string[] }[] = Array.from(
      { length: count },
      (_, i) => {
        const suffix =
          batchNaming === "alpha"
            ? String.fromCharCode(65 + (i % 26)) +
              (i >= 26 ? String(Math.floor(i / 26)) : "")
            : String(i + 1);
        return {
          teamName: `${prefix} ${suffix}`,
          memberIds: [],
        };
      }
    );

    const anchorPool =
      batchAnchorDivision !== "none"
        ? shuffleArray(
            batchEligibleUsers.filter(
              (u) => u.divisionId === batchAnchorDivision
            )
          )
        : [];
    const otherPool = shuffleArray(
      batchEligibleUsers.filter(
        (u) =>
          batchAnchorDivision === "none" || u.divisionId !== batchAnchorDivision
      )
    );

    // Stage 1: Distribute Anchor division (e.g. Kominfo/Medinkom) evenly round-robin
    anchorPool.forEach((u, idx) => {
      buckets[idx % count].memberIds.push(u.id);
    });

    // Stage 2: Distribute remaining members into the smallest bucket first for balanced team sizes
    otherPool.forEach((u) => {
      let smallestIdx = 0;
      for (let i = 1; i < buckets.length; i++) {
        if (buckets[i].memberIds.length < buckets[smallestIdx].memberIds.length) {
          smallestIdx = i;
        }
      }
      buckets[smallestIdx].memberIds.push(u.id);
    });

    setBatchPreview(buckets);
  };

  const handleSaveBatch = () => {
    const nonEmpty = batchPreview.filter((b) => b.memberIds.length > 0);
    if (nonEmpty.length === 0) return;
    createContentProjectsBatch(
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
    setBatchPreview([]);
    setShowBatch(false);
  };

  const handleUpdateTheme = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThemeProject) return;
    updateContentTheme(
      activeThemeProject.id,
      editThemeText.trim(),
      editThemeDesc.trim(),
      editBriefDeadline
        ? new Date(editBriefDeadline).toISOString()
        : undefined,
      editContentDeadline
        ? new Date(editContentDeadline).toISOString()
        : undefined
    );
    setOpenThemeId(null);
  };

  const handleBriefSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBriefProject || !briefSummary.trim()) return;
    submitContentBrief(activeBriefProject.id, {
      summary: briefSummary,
      targetPlatform: briefPlatform,
      refLink: briefRef || undefined,
      fileName: briefFile || undefined,
    });
    setOpenBriefId(null);
    setBriefSummary("");
    setBriefRef("");
    setBriefFile("");
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeContentProject || !contentLink.trim()) return;
    submitFinalContent(activeContentProject.id, {
      contentLink,
      caption: contentCaption,
      fileName: contentFile || undefined,
    });
    setOpenContentId(null);
    setContentLink("");
    setContentCaption("");
    setContentFile("");
  };

  const statusBadge = (cp: ContentProject) => {
    switch (cp.status) {
      case "draft_brief":
        return { label: "Menunggu Brief", cls: "bg-slate-100 text-slate-700" };
      case "review_brief":
        return {
          label: "Review Admin",
          cls: "bg-amber-50 text-amber-700 border border-amber-200",
        };
      case "revision":
        return {
          label: "Revisi Brief",
          cls: "bg-rose-50 text-rose-700 border border-rose-200",
        };
      case "brief_acc":
        return {
          label: "Brief ACC",
          cls: "bg-emerald-50 text-emerald-700 border border-emerald-200",
        };
      case "content_submitted":
        return {
          label: "Konten Disubmit",
          cls: "bg-blue-50 text-[#00338D] border border-blue-200",
        };
      case "completed":
        return { label: "Selesai", cls: "bg-emerald-600 text-white" };
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Team Konten
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            {isManager
              ? "Bentuk team, tinjau brief konten, dan verifikasi hasil publikasi."
              : "Kelola brief dan submit hasil produksi konten untuk team Anda."}
          </p>
        </div>

        {isManager && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setBatchPreview([]);
                setShowBatch(true);
              }}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-[#00338D] hover:text-[#00338D] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#00338D]" />
              <span>Generate Banyak Team</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPickerNotice(null);
                setShowCreate(true);
              }}
              className="inline-flex w-fit items-center gap-2 rounded-full bg-[#00338D] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#00266B] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Bentuk Team</span>
            </button>
          </div>
        )}
      </div>

      {/* Minimalist Underline Filter Tabs (Manager Only) */}
      {isManager && (
        <div className="flex items-center gap-5 border-b border-slate-200/80 overflow-x-auto no-scrollbar">
          {[
            { id: "all" as const, label: "Semua Team", count: visibleProjects.length },
            {
              id: "mine" as const,
              label: "Team Saya",
              count: visibleProjects.filter((cp) =>
                cp.memberIds.includes(currentUser.id)
              ).length,
            },
            {
              id: "needs_review" as const,
              label: "Perlu Review",
              count: visibleProjects.filter(
                (cp) =>
                  cp.status === "review_brief" ||
                  cp.status === "content_submitted"
              ).length,
            },
          ].map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "relative flex shrink-0 items-center gap-1.5 pb-2.5 text-xs font-semibold transition-colors cursor-pointer",
                  active ? "text-[#00338D]" : "text-slate-500 hover:text-slate-800"
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold",
                    active
                      ? "bg-blue-50 text-[#00338D]"
                      : "bg-slate-100 text-slate-500"
                  )}
                >
                  {tab.count}
                </span>
                {active && (
                  <motion.div
                    layoutId="content-underline"
                    className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-[#00338D]"
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Content Project Cards */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center">
          <Film className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2.5 text-sm font-bold text-slate-700">
            Belum ada team konten
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isManager
              ? "Klik 'Bentuk Team' untuk membuat proyek konten baru."
              : "Anda belum tergabung dalam team konten aktif saat ini."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredProjects.map((cp) => {
            const badge = statusBadge(cp);
            const stepIndex = getStepIndex(cp.status);
            const isMember = cp.memberIds.includes(currentUser.id);
            const members = state.users.filter((u) =>
              cp.memberIds.includes(u.id)
            );
            const hasTheme = Boolean(cp.theme && cp.theme.trim().length > 0);

            return (
              <div
                key={cp.id}
                className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs transition-colors hover:border-slate-300"
              >
                {/* Top Badges + Points */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#00338D]">
                      <Film className="h-3 w-3" />
                      {cp.teamName}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                        badge.cls
                      )}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <span className="font-mono text-xs font-bold text-[#00338D]">
                    +{cp.pointsReward} pts
                  </span>
                </div>

                {/* Theme & Description */}
                <div className="mt-3 flex flex-wrap items-start justify-between gap-2">
                  <div>
                    {hasTheme ? (
                      <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                        {cp.theme}
                      </h3>
                    ) : (
                      <h3 className="text-base font-semibold italic text-slate-400 sm:text-lg">
                        Tema belum ditentukan (menyusul)
                      </h3>
                    )}
                    {cp.description && (
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {cp.description}
                      </p>
                    )}
                  </div>

                  {isManager && cp.status !== "completed" && (
                    <button
                      type="button"
                      onClick={() => {
                        setOpenThemeId(cp.id);
                        setEditThemeText(cp.theme ?? "");
                        setEditThemeDesc(cp.description ?? "");
                        setEditBriefDeadline(
                          cp.briefDeadline ? cp.briefDeadline.slice(0, 10) : ""
                        );
                        setEditContentDeadline(
                          cp.contentDeadline
                            ? cp.contentDeadline.slice(0, 10)
                            : ""
                        );
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-[#FAFAF8] px-3 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#00338D] hover:text-[#00338D] cursor-pointer"
                    >
                      <PencilLine className="h-3 w-3" />
                      {hasTheme ? "Ubah Tema & Deadline" : "Atur Tema & Deadline"}
                    </button>
                  )}
                </div>

                {/* Deadlines & Members Compact Row */}
                <div className="mt-4 flex flex-col gap-3 border-y border-slate-100 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Users className="mr-0.5 h-3.5 w-3.5 text-slate-400" />
                    {members.map((m) => (
                      <span
                        key={m.id}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                          m.id === currentUser.id
                            ? "border-blue-200 bg-blue-50 text-[#00338D] font-semibold"
                            : "border-slate-200 bg-[#FAFAF8] text-slate-700"
                        )}
                      >
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white text-[9px] font-bold text-slate-600">
                          {m.avatarInitials}
                        </span>
                        {m.fullName}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      Brief:{" "}
                      <strong className="text-slate-700">
                        {cp.briefDeadline
                          ? formatDateID(cp.briefDeadline)
                          : "Menyusul"}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      Konten:{" "}
                      <strong className="text-slate-700">
                        {cp.contentDeadline
                          ? formatDateID(cp.contentDeadline)
                          : "Menyusul"}
                      </strong>
                    </span>
                  </div>
                </div>

                {/* Compact 4-Stage Stepper */}
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {STEPS.map((st, idx) => {
                    const stepNum = idx + 1;
                    const done =
                      stepNum < stepIndex || cp.status === "completed";
                    const current =
                      stepNum === stepIndex && cp.status !== "completed";
                    return (
                      <div
                        key={st.key}
                        className={cn(
                          "flex items-center gap-2 rounded-2xl border px-3 py-2 text-[11px] font-semibold transition-colors",
                          done
                            ? "border-emerald-200 bg-emerald-50/70 text-emerald-800"
                            : current
                            ? "border-blue-200 bg-blue-50/80 text-[#00338D]"
                            : "border-slate-100 bg-[#FAFAF8] text-slate-400"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                            done
                              ? "bg-emerald-600 text-white"
                              : current
                              ? "bg-[#00338D] text-white"
                              : "bg-slate-200 text-slate-500"
                          )}
                        >
                          {done ? "✓" : stepNum}
                        </span>
                        <span className="truncate">{st.label}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Brief Details (if uploaded) */}
                {cp.brief && (
                  <div className="mt-4 rounded-2xl border border-slate-200/80 bg-[#FAFAF8] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-800">
                        Brief Konten &bull; {cp.brief.targetPlatform}
                      </p>
                      {cp.brief.fileName && (
                        <span className="font-mono text-[11px] text-slate-500">
                          {cp.brief.fileName}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                      {cp.brief.summary}
                    </p>
                    {cp.brief.refLink && (
                      <a
                        href={cp.brief.refLink}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#00338D] hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Referensi Brief
                      </a>
                    )}
                  </div>
                )}

                {/* Admin Feedback */}
                {cp.adminFeedback && (
                  <div
                    className={cn(
                      "mt-3 flex items-start gap-2 rounded-2xl border p-3.5 text-xs",
                      cp.status === "revision"
                        ? "border-rose-200 bg-rose-50 text-rose-800"
                        : "border-emerald-200 bg-emerald-50 text-emerald-800"
                    )}
                  >
                    {cp.status === "revision" ? (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : (
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    <div>
                      <p className="font-bold">Catatan Admin:</p>
                      <p className="mt-0.5">{cp.adminFeedback}</p>
                    </div>
                  </div>
                )}

                {/* Final Content Submission Display */}
                {cp.submission && (
                  <div className="mt-3 rounded-2xl border border-blue-200 bg-blue-50/50 p-4">
                    <p className="text-xs font-bold text-[#00338D]">
                      Hasil Konten Final
                    </p>
                    {cp.submission.caption && (
                      <p className="mt-1 text-xs text-slate-700">
                        {cp.submission.caption}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <a
                        href={cp.submission.contentLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#00338D] hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        {cp.submission.contentLink}
                      </a>
                      {cp.submission.fileName && (
                        <span className="font-mono text-[11px] text-slate-500">
                          {cp.submission.fileName}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Action Triggers */}
                {(((isMember || isManager) &&
                  (cp.status === "draft_brief" ||
                    cp.status === "revision" ||
                    cp.status === "brief_acc")) ||
                  (isManager &&
                    (cp.status === "review_brief" ||
                      cp.status === "content_submitted"))) && (
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                    {(isMember || isManager) &&
                      (cp.status === "draft_brief" ||
                        cp.status === "revision") && (
                        <button
                          type="button"
                          onClick={() => {
                            setOpenBriefId(cp.id);
                            setBriefSummary(cp.brief?.summary ?? "");
                            setBriefPlatform(
                              cp.brief?.targetPlatform ??
                                "Instagram Reels & Carousel"
                            );
                            setBriefRef(cp.brief?.refLink ?? "");
                            setBriefFile(cp.brief?.fileName ?? "");
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#00338D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00266B] cursor-pointer"
                        >
                          <FileUp className="h-3.5 w-3.5" />
                          {cp.status === "revision"
                            ? "Upload Revisi Brief"
                            : "Upload Brief Konten"}
                        </button>
                      )}

                    {isManager && cp.status === "review_brief" && (
                      <button
                        type="button"
                        onClick={() => {
                          setOpenReviewId(cp.id);
                          setReviewFeedback(
                            "Brief disetujui! Silakan lanjutkan ke tahap produksi konten."
                          );
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-600 cursor-pointer"
                      >
                        Review &amp; ACC Brief
                      </button>
                    )}

                    {(isMember || isManager) && cp.status === "brief_acc" && (
                      <button
                        type="button"
                        onClick={() => {
                          setOpenContentId(cp.id);
                          setContentLink("");
                          setContentCaption("");
                          setContentFile("");
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Submit Konten Final
                      </button>
                    )}

                    {isManager && cp.status === "content_submitted" && (
                      <button
                        type="button"
                        onClick={() => completeContentProject(cp.id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#00338D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00266B] cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Tandai Selesai (+{cp.pointsReward} Poin)
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal 1: Admin Create Team */}
      <ResponsiveModal
        open={isManager && showCreate}
        onClose={() => setShowCreate(false)}
        title="Bentuk Team Konten"
        subtitle="Pilih anggota team dan tenggat. Tema bisa diisi sekarang atau menyusul."
        size="xl"
      >
        <form onSubmit={handleCreateProject} className="space-y-4">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left Column: Info Team, Tema & Deadline */}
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
                  onChange={(e) => setPointsReward(Number(e.target.value))}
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

            {/* Right Column: Searchable Member Dropdown + Auto-Pick */}
            <div className="space-y-2.5 lg:col-span-6">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  Pilih Anggota Team ({selectedMembers.length} dipilih)
                </label>
                {selectedMembers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMembers([]);
                      setPickerNotice(null);
                    }}
                    className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    Reset Pilihan
                  </button>
                )}
              </div>

              {/* Selected Member Chips */}
              {selectedMembers.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selectedMembers.map((id) => {
                    const u = state.users.find((usr) => usr.id === id);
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

              {/* Searchable Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMemberDropdownOpen((v) => !v)}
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
                      memberDropdownOpen && "rotate-180"
                    )}
                  />
                </button>

                {memberDropdownOpen && (
                  <div className="mt-1.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
                    <div className="relative mb-2">
                      <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={memberSearch}
                        onChange={(e) => setMemberSearch(e.target.value)}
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
                            state.divisions.find((d) => d.id === u.divisionId)
                              ?.name ?? "";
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
                                <p className="truncate font-semibold">
                                  {u.fullName}
                                </p>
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

              {/* Random & Bagi Rata Divisi Controls */}
              <div className="rounded-2xl border border-slate-200/80 bg-[#FAFAF8] p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-600">
                    Bantuan Pilih Otomatis ({unassignedUsers.length} belum masuk team)
                  </span>
                </div>

                <div className="space-y-2">
                  {/* Random dari yang belum kepilih */}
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

                  {/* Ambil 1 dari Biro / Semua Divisi */}
                  <div className="flex items-center gap-1.5">
                    <select
                      value={distributeDivision}
                      onChange={(e) => setDistributeDivision(e.target.value)}
                      className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#00338D] focus:outline-none"
                    >
                      <option value="all">Semua Divisi (1/divisi)</option>
                      {state.divisions.map((d) => (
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
                        {distributeDivision === "all"
                          ? "1 / Divisi"
                          : "+1 dari Biro"}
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
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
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

      {/* Modal 1B: Set / Edit Theme & Deadline Menyusul */}
      <ResponsiveModal
        open={Boolean(isManager && activeThemeProject)}
        onClose={() => setOpenThemeId(null)}
        title="Atur Tema & Deadline"
        subtitle={activeThemeProject ? activeThemeProject.teamName : undefined}
      >
        {activeThemeProject && (
          <form onSubmit={handleUpdateTheme} className="space-y-3.5">
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Tema Konten (Opsional)
              </label>
              <input
                value={editThemeText}
                onChange={(e) => setEditThemeText(e.target.value)}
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
                value={editThemeDesc}
                onChange={(e) => setEditThemeDesc(e.target.value)}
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
                  value={editBriefDeadline}
                  onChange={(e) => setEditBriefDeadline(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">
                  Deadline Konten Final
                </label>
                <input
                  type="date"
                  value={editContentDeadline}
                  onChange={(e) => setEditContentDeadline(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setOpenThemeId(null)}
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

      {/* Modal 2: Upload / Revise Brief */}
      <ResponsiveModal
        open={Boolean(activeBriefProject)}
        onClose={() => setOpenBriefId(null)}
        title={
          activeBriefProject?.status === "revision"
            ? "Upload Revisi Brief"
            : "Upload Brief Konten"
        }
        subtitle={
          activeBriefProject
            ? `${activeBriefProject.teamName}${
                activeBriefProject.theme ? ` • ${activeBriefProject.theme}` : ""
              }`
            : undefined
        }
      >
        {activeBriefProject && (
          <form onSubmit={handleBriefSubmit} className="space-y-3.5">
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Ringkasan Konsep &amp; Alur Konten
              </label>
              <textarea
                required
                rows={4}
                value={briefSummary}
                onChange={(e) => setBriefSummary(e.target.value)}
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
                  value={briefPlatform}
                  onChange={(e) => setBriefPlatform(e.target.value)}
                  placeholder="IG Reels / Carousel"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">
                  Link Referensi (Opsional)
                </label>
                <input
                  value={briefRef}
                  onChange={(e) => setBriefRef(e.target.value)}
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
                  {briefFile || "Pilih file brief (.pdf / .docx / gambar)"}
                </span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) =>
                    setBriefFile(e.target.files?.[0]?.name ?? "")
                  }
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setOpenBriefId(null)}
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

      {/* Modal 3: Admin Review Brief */}
      <ResponsiveModal
        open={Boolean(isManager && activeReviewProject)}
        onClose={() => setOpenReviewId(null)}
        title="Review Brief Konten"
        subtitle={
          activeReviewProject
            ? `${activeReviewProject.teamName}${
                activeReviewProject.theme
                  ? ` • ${activeReviewProject.theme}`
                  : ""
              }`
            : undefined
        }
      >
        {activeReviewProject && (
          <div className="space-y-4">
            {activeReviewProject.brief && (
              <div className="rounded-2xl border border-slate-200 bg-[#FAFAF8] p-3.5 text-xs text-slate-700">
                <p className="font-bold text-slate-900">
                  {activeReviewProject.brief.targetPlatform}
                </p>
                <p className="mt-1 leading-relaxed">
                  {activeReviewProject.brief.summary}
                </p>
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Catatan untuk Team
              </label>
              <textarea
                rows={3}
                value={reviewFeedback}
                onChange={(e) => setReviewFeedback(e.target.value)}
                placeholder="Catatan persetujuan atau poin revisi..."
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  reviewContentBrief(
                    activeReviewProject.id,
                    "revision",
                    reviewFeedback || "Mohon perbaiki alur visual."
                  );
                  setOpenReviewId(null);
                }}
                className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                Minta Revisi
              </button>
              <button
                type="button"
                onClick={() => {
                  reviewContentBrief(
                    activeReviewProject.id,
                    "brief_acc",
                    reviewFeedback
                  );
                  setOpenReviewId(null);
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

      {/* Modal 4: Submit Final Content */}
      <ResponsiveModal
        open={Boolean(activeContentProject)}
        onClose={() => setOpenContentId(null)}
        title="Submit Hasil Konten"
        subtitle={
          activeContentProject
            ? `${activeContentProject.teamName}${
                activeContentProject.theme
                  ? ` • ${activeContentProject.theme}`
                  : ""
              }`
            : undefined
        }
      >
        {activeContentProject && (
          <form onSubmit={handleFinalSubmit} className="space-y-3.5">
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Link Hasil Konten
              </label>
              <input
                required
                value={contentLink}
                onChange={(e) => setContentLink(e.target.value)}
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
                value={contentCaption}
                onChange={(e) => setContentCaption(e.target.value)}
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
                  {contentFile || "Upload file konten (opsional)"}
                </span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) =>
                    setContentFile(e.target.files?.[0]?.name ?? "")
                  }
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setOpenContentId(null)}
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

      {/* Modal 5: Batch Team Generator (Kominfo-First Distribution) */}
      <ResponsiveModal
        open={isManager && showBatch}
        onClose={() => setShowBatch(false)}
        title="Generate Banyak Team Sekaligus"
        subtitle="Bagi rata divisi inti (misal Kominfo/Medinkom) lalu sebar merata sisa anggota. Tema bisa diisi menyusul."
        size="xl"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left Column: Config */}
            <div className="space-y-3 lg:col-span-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* Mode Toggle: Jumlah Team vs Orang per Team */}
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
                        setBatchNaming(e.target.value as "number" | "alpha")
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
                    {state.divisions.map((d) => (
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
                  Kosongkan deadline jika tiap team berbeda — bisa diatur per team nanti lewat &ldquo;Atur Tema &amp; Deadline&rdquo;.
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
                onClick={generateBatchPreview}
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

            {/* Right Column: Batch Preview List */}
            <div className="lg:col-span-7">
              {batchPreview.length === 0 ? (
                <div className="flex h-full min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-[#FAFAF8] p-6 text-center">
                  <Sparkles className="h-7 w-7 text-slate-300" />
                  <p className="mt-2 text-xs font-bold text-slate-600">
                    Preview Pembagian Team
                  </p>
                  <p className="mt-1 max-w-xs text-[11px] text-slate-400">
                    Atur jumlah team atau target anggota di sebelah kiri, lalu klik &ldquo;Generate Preview&rdquo; untuk melihat hasil pembagian.
                  </p>
                </div>
              ) : (
                <div className="grid max-h-[380px] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                  {batchPreview.map((bucket, idx) => {
                    const anchorCount =
                      batchAnchorDivision !== "none"
                        ? bucket.memberIds.filter(
                            (id) =>
                              state.users.find((u) => u.id === id)
                                ?.divisionId === batchAnchorDivision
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
                              setBatchPreview((prev) =>
                                prev.map((item, i) =>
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
                              const u = state.users.find(
                                (usr) => usr.id === uid
                              );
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
              onClick={() => setShowBatch(false)}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSaveBatch}
              disabled={
                batchPreview.filter((b) => b.memberIds.length > 0).length === 0
              }
              className="rounded-full bg-[#00338D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#00266B] disabled:opacity-50 cursor-pointer"
            >
              Simpan{" "}
              {batchPreview.filter((b) => b.memberIds.length > 0).length || ""}{" "}
              Team
            </button>
          </div>
        </div>
      </ResponsiveModal>
    </div>
  );
}
