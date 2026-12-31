"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Copy,
  ExternalLink,
  FileUp,
  Film,
  Link2,
  PencilLine,
  Plus,
  Scale,
  Search,
  Send,
  Shuffle,
  Sparkles,
  TrendingUp,
  Users,
  Video,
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
type OmfcTab = "teams" | "review_bm" | "penilaian_bm" | "insight";

const STEPS: { key: string; label: string }[] = [
  { key: "tema", label: "Tema" },
  { key: "konsep", label: "Konsep" },
  { key: "produksi", label: "Produksi" },
  { key: "review", label: "Review BM" },
  { key: "final", label: "Final" },
  { key: "insight", label: "Insight H+7" },
];

function getStepIndex(cp: ContentProject): number {
  switch (cp.status) {
    case "draft_brief":
    case "revision":
    case "review_brief":
      return 2;
    case "brief_acc":
      return cp.productionPresentIds && cp.productionPresentIds.length > 0
        ? 4
        : 3;
    case "review_draft":
      return 4;
    case "draft_approved":
      return 5;
    case "content_submitted":
      return 6;
    case "completed":
      return 6;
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
    saveProductionAttendance,
    submitDraftForReview,
    reviewContentDraft,
    submitFinalContent,
    submitContentInsight,
    saveBmEvaluation,
  } = useGenbi();

  const isManager = canManageContent(currentUser);

  const [omfcTab, setOmfcTab] = useState<OmfcTab>("teams");
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string | null>(
    null
  );
  const [activeStage, setActiveStage] = useState<number>(2);
  const [previewProjectId, setPreviewProjectId] = useState<string | null>(null);
  const [copiedList, setCopiedList] = useState(false);
  const [rosterSearch, setRosterSearch] = useState("");
  const [filter, setFilter] = useState<ContentFilter>("all");
  const [showCreate, setShowCreate] = useState(false);
  const [showBatch, setShowBatch] = useState(false);

  // Workspace inline inputs
  const [wsConceptText, setWsConceptText] = useState("");
  const [wsPresentIds, setWsPresentIds] = useState<string[]>([]);
  const [wsDraftLink, setWsDraftLink] = useState("");
  const [wsFinalLink, setWsFinalLink] = useState("");
  const [wsInsightLink, setWsInsightLink] = useState("");
  const [wsReach, setWsReach] = useState("");
  const [wsImpressions, setWsImpressions] = useState("");
  const [wsEngagement, setWsEngagement] = useState("");
  const [wsNotice, setWsNotice] = useState<string | null>(null);

  // Penilaian BM state
  const [evalProjectId, setEvalProjectId] = useState<string>(
    state.contentProjects[0]?.id ?? ""
  );
  const [evalInsight, setEvalInsight] = useState(85);
  const [evalQuality, setEvalQuality] = useState(85);
  const [evalMaterial, setEvalMaterial] = useState(85);
  const [evalTimeliness, setEvalTimeliness] = useState(100);
  const [evalSavedNotice, setEvalSavedNotice] = useState<string | null>(null);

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
        return { label: "Belum kirim konsep", cls: "bg-slate-100 text-slate-700" };
      case "review_brief":
        return {
          label: "Konsep menunggu BM",
          cls: "bg-amber-50 text-amber-700 border border-amber-200",
        };
      case "revision":
        return {
          label: "Revisi konsep/draft",
          cls: "bg-rose-50 text-rose-700 border border-rose-200",
        };
      case "brief_acc":
        return {
          label: "Sedang produksi",
          cls: "bg-emerald-50 text-emerald-700 border border-emerald-200",
        };
      case "review_draft":
        return {
          label: "Review link BM",
          cls: "bg-amber-50 text-amber-700 border border-amber-200",
        };
      case "draft_approved":
        return {
          label: "Draft disetujui BM",
          cls: "bg-emerald-50 text-emerald-700 border border-emerald-200",
        };
      case "content_submitted":
        return {
          label: "Tayang · Menunggu H+7",
          cls: "bg-blue-50 text-[#00338D] border border-blue-200",
        };
      case "completed":
        return { label: "Insight terkumpul", cls: "bg-emerald-600 text-white" };
    }
  };

  const openWorkspace = (cp: ContentProject) => {
    setActiveWorkspaceId(cp.id);
    setActiveStage(getStepIndex(cp));
    setWsConceptText(cp.brief?.summary ?? "");
    setWsPresentIds(cp.productionPresentIds ?? []);
    setWsDraftLink(cp.draftReview?.previewLink ?? "");
    setWsFinalLink(cp.submission?.contentLink ?? "");
    setWsInsightLink(cp.insight?.screenshotLink ?? "");
    setWsReach(cp.insight ? String(cp.insight.reach) : "");
    setWsImpressions(cp.insight ? String(cp.insight.impressions) : "");
    setWsEngagement(cp.insight ? String(cp.insight.engagement) : "");
    setWsNotice(null);
  };

  const previewProject =
    visibleProjects.find((cp) => cp.id === previewProjectId) ?? null;

  const rosterFilteredProjects = filteredProjects.filter((cp) => {
    const q = rosterSearch.trim().toLowerCase();
    if (!q) return true;
    const memberNames = state.users
      .filter((u) => cp.memberIds.includes(u.id))
      .map((u) => u.fullName.toLowerCase())
      .join(" ");
    return (
      cp.teamName.toLowerCase().includes(q) ||
      cp.theme.toLowerCase().includes(q) ||
      memberNames.includes(q)
    );
  });

  const activeWorkspace =
    visibleProjects.find((cp) => cp.id === activeWorkspaceId) ?? null;

  const conceptQueue = visibleProjects.filter(
    (cp) => cp.status === "review_brief"
  );
  const draftQueue = visibleProjects.filter(
    (cp) => cp.status === "review_draft"
  );
  const totalReviewQueue = conceptQueue.length + draftQueue.length;

  const evalProject =
    visibleProjects.find((cp) => cp.id === evalProjectId) ??
    visibleProjects[0] ??
    null;
  const liveFinalScore = Number(
    (
      evalInsight * 0.3 +
      evalQuality * 0.25 +
      evalMaterial * 0.25 +
      evalTimeliness * 0.2
    ).toFixed(1)
  );
  const livePredicate =
    liveFinalScore >= 80
      ? "Sangat baik"
      : liveFinalScore >= 75
      ? "Baik"
      : liveFinalScore >= 60
      ? "Cukup"
      : "Perlu evaluasi";

  const totalReach = visibleProjects.reduce(
    (sum, cp) => sum + (cp.insight?.reach ?? 0),
    0
  );
  const totalImpressions = visibleProjects.reduce(
    (sum, cp) => sum + (cp.insight?.impressions ?? 0),
    0
  );
  const insightCount = visibleProjects.filter((cp) => Boolean(cp.insight)).length;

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
              ? "Kelola tim, review konsep & draft konten, penilaian BM, dan rekap insight."
              : "Alur kolaborasi: Konsep & Brief → Produksi & Presensi → Review BM → Tautan Final → Insight H+7."}
          </p>
        </div>

        {activeWorkspace ? (
          <div className="shrink-0">
            <select
              value={activeWorkspace.id}
              onChange={(e) => {
                const next = visibleProjects.find(
                  (p) => p.id === e.target.value
                );
                if (next) openWorkspace(next);
              }}
              className="rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-2xs focus:border-[#00338D] focus:outline-none"
            >
              {visibleProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.teamName} {p.theme ? `· ${p.theme}` : ""}
                </option>
              ))}
            </select>
          </div>
        ) : isManager ? (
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
        ) : null}
      </div>

      {/* OMFC Sub-Navigation Tabs (Hidden when inside a team workspace) */}
      {!activeWorkspace && (
        <div className="flex items-center gap-5 border-b border-slate-200/80 overflow-x-auto no-scrollbar">
          {[
            { id: "teams" as const, label: "Tim & Alur Konten", badge: visibleProjects.length },
            ...(isManager
              ? [
                  {
                    id: "review_bm" as const,
                    label: "Review BM",
                    badge: totalReviewQueue,
                  },
                  {
                    id: "penilaian_bm" as const,
                    label: "Penilaian BM",
                  },
                ]
              : []),
            { id: "insight" as const, label: "Insight", badge: insightCount },
          ].map((tab) => {
            const active = omfcTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setOmfcTab(tab.id)}
                className={cn(
                  "relative flex shrink-0 items-center gap-1.5 pb-2.5 text-xs font-semibold transition-colors cursor-pointer",
                  active
                    ? "text-[#00338D]"
                    : "text-slate-500 hover:text-slate-800"
                )}
              >
                <span>{tab.label}</span>
                {typeof tab.badge === "number" && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold",
                      tab.id === "review_bm" && tab.badge > 0
                        ? "bg-amber-100 text-amber-800"
                        : active
                        ? "bg-blue-50 text-[#00338D]"
                        : "bg-slate-100 text-slate-500"
                    )}
                  >
                    {tab.badge}
                  </span>
                )}
                {active && (
                  <motion.div
                    layoutId="omfc-main-tabs"
                    className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-[#00338D]"
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* VIEW A: 6-STAGE OMFC WORKSPACE KELOMPOK */}
      {activeWorkspace ? (
        (() => {
          const cp = activeWorkspace;
          const badge = statusBadge(cp);
          const stepIndex = getStepIndex(cp);
          const members = state.users.filter((u) => cp.memberIds.includes(u.id));
          const isMember = cp.memberIds.includes(currentUser.id) || isManager;

          return (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setActiveWorkspaceId(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00338D] hover:underline cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Kembali ke Daftar Tim</span>
                </button>

                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-[11px] font-bold",
                    badge.cls
                  )}
                >
                  {badge.label}
                </span>
              </div>

              {/* Workspace Header + 6-Stage Stepper */}
              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#00338D]">
                      {cp.teamName}
                      {cp.weekLabel ? ` · ${cp.weekLabel}` : ""}
                    </span>
                    <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                      {cp.theme || "Tema belum ditentukan (menyusul)"}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {cp.description ||
                        "Ikuti 6 tahapan OMFC mulai dari konsep, produksi, review BM, hingga insight H+7."}
                    </p>
                  </div>
                  <div className="text-left sm:text-right text-xs text-slate-500">
                    <p>
                      Deadline Brief:{" "}
                      <strong className="text-slate-800">
                        {cp.briefDeadline
                          ? formatDateID(cp.briefDeadline)
                          : "Menyusul"}
                      </strong>
                    </p>
                    <p>
                      Tayang / Final:{" "}
                      <strong className="text-slate-800">
                        {cp.contentDeadline
                          ? formatDateID(cp.contentDeadline)
                          : "Menyusul"}
                      </strong>
                    </p>
                  </div>
                </div>

                {/* Interactive 6-Stage Stepper (Only unlocked stages can be opened) */}
                <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                  {STEPS.map((st, idx) => {
                    const num = idx + 1;
                    const done = num < stepIndex || cp.status === "completed";
                    const unlocked =
                      num <= stepIndex || cp.status === "completed" || isManager;
                    const selected = activeStage === num;
                    return (
                      <button
                        key={st.key}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => unlocked && setActiveStage(num)}
                        className={cn(
                          "flex items-center gap-2 rounded-2xl border px-3 py-2 text-left text-[11px] font-semibold transition-all",
                          selected
                            ? "border-[#00338D] bg-blue-50 text-[#00338D] ring-2 ring-[#00338D]/15"
                            : done
                            ? "border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:border-emerald-300 cursor-pointer"
                            : unlocked
                            ? "border-blue-200 bg-white text-[#00338D] hover:bg-blue-50/40 cursor-pointer"
                            : "border-slate-100 bg-[#FAFAF8] text-slate-400 opacity-65 cursor-not-allowed"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                            selected
                              ? "bg-[#00338D] text-white"
                              : done
                              ? "bg-emerald-600 text-white"
                              : unlocked
                              ? "bg-blue-100 text-[#00338D]"
                              : "bg-slate-200 text-slate-500"
                          )}
                        >
                          {done ? "✓" : unlocked ? num : "🔒"}
                        </span>
                        <span className="truncate">{st.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {wsNotice && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
                  {wsNotice}
                </div>
              )}

              {/* 2-Column Workspace Content + Sticky Anggota Kelompok Sidebar */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-8">
                  {/* 01: Tema umum & rincian */}
                  {activeStage === 1 && (
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      01
                    </span>
                    <Sparkles className="h-4 w-4 text-[#00338D]" />
                    <h3 className="text-sm font-bold text-slate-900">
                      Tema umum &amp; rincian
                    </h3>
                  </div>
                  {isManager && (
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
                      <span>Atur Tema &amp; Deadline</span>
                    </button>
                  )}
                </div>

                <div className="mt-4 rounded-2xl border border-slate-100 bg-[#FAFAF8] p-4">
                  <p className="text-base font-bold text-slate-900">
                    {cp.theme || "Tema belum ditetapkan"}
                  </p>
                  {cp.description && (
                    <p className="mt-1 text-xs text-slate-600">
                      {cp.description}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {members.map((m) => (
                      <span
                        key={m.id}
                        className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                      >
                        {m.fullName}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
                  )}

              {/* 02: Konsep & brief */}
                  {activeStage === 2 && (
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      02
                    </span>
                    <FileUp className="h-4 w-4 text-[#00338D]" />
                    <h3 className="text-sm font-bold text-slate-900">
                      Konsep &amp; brief
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {cp.status === "draft_brief"
                      ? "Belum dikirim"
                      : cp.status === "review_brief"
                      ? "Menunggu BM"
                      : cp.status === "revision"
                      ? "Perlu revisi"
                      : "Disetujui"}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Ceritakan ide, format konten, hook, dan sumber yang akan
                  dipakai. BM akan mengecek arah konsep sebelum produksi.
                </p>

                <div>
                  <label className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    IDE KONTEN TIM
                  </label>
                  <textarea
                    rows={3}
                    value={wsConceptText}
                    onChange={(e) => setWsConceptText(e.target.value)}
                    disabled={!isMember}
                    placeholder="Contoh: Reels 30 detik tentang cara BI menjaga kestabilan rupiah — mulai dari hook, urutan cerita, hingga CTA..."
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-[#FAFAF8] px-4 py-3 text-xs text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
                  />
                </div>

                {cp.status === "review_brief" && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2 text-xs font-medium text-[#00338D]">
                    Konsep terkirim — menunggu BM memberi keputusan.
                  </div>
                )}
                {cp.status === "revision" && cp.adminFeedback && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-800">
                    Catatan revisi BM: {cp.adminFeedback}
                  </div>
                )}
                {(cp.status === "brief_acc" ||
                  cp.status === "review_draft" ||
                  cp.status === "draft_approved" ||
                  cp.status === "content_submitted" ||
                  cp.status === "completed") && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
                    ✓ Konsep disetujui. Gas lanjut ke produksi!
                  </div>
                )}

                {isMember && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        if (!wsConceptText.trim()) return;
                        submitContentBrief(cp.id, {
                          summary: wsConceptText.trim(),
                          targetPlatform: "Instagram Reels & Carousel",
                        });
                        setWsNotice("Konsep berhasil dikirim ke BM untuk direview.");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#00338D] px-5 py-2 text-xs font-bold text-white hover:bg-[#00266B] cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Kirim konsep</span>
                    </button>
                  </div>
                )}
              </div>
                  )}

              {/* 03: Produksi & presensi */}
                  {activeStage === 3 && (
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      03
                    </span>
                    <Video className="h-4 w-4 text-[#00338D]" />
                    <h3 className="text-sm font-bold text-slate-900">
                      Produksi &amp; presensi
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {wsPresentIds.length}/{members.length} hadir
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Siapa yang hadir saat produksi? Pilih anggota yang terlibat.
                </p>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {members.map((m) => {
                    const checked = wsPresentIds.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() =>
                          setWsPresentIds((prev) =>
                            prev.includes(m.id)
                              ? prev.filter((id) => id !== m.id)
                              : [...prev, m.id]
                          )
                        }
                        className={cn(
                          "flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer",
                          checked
                            ? "border-[#00338D] bg-blue-50/70 text-[#00338D] font-semibold"
                            : "border-slate-200 bg-[#FAFAF8] text-slate-700"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                            checked
                              ? "border-[#00338D] bg-[#00338D] text-white"
                              : "border-slate-300 bg-white"
                          )}
                        >
                          {checked && <Check className="h-3 w-3" />}
                        </span>
                        <span className="truncate">{m.fullName}</span>
                      </button>
                    );
                  })}
                </div>

                {isMember && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        saveProductionAttendance(cp.id, wsPresentIds);
                        setWsNotice(
                          `Presensi produksi disimpan (${wsPresentIds.length} anggota hadir).`
                        );
                        if (wsPresentIds.length > 0) setActiveStage(4);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#00338D] px-5 py-2 text-xs font-bold text-white hover:bg-[#00266B] cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Simpan presensi &amp; produksi</span>
                    </button>
                  </div>
                )}
              </div>
                  )}

              {/* 04: Review link konten */}
                  {activeStage === 4 && (
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      04
                    </span>
                    <ClipboardCheck className="h-4 w-4 text-[#00338D]" />
                    <h3 className="text-sm font-bold text-slate-900">
                      Review link konten
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {cp.status === "review_draft"
                      ? "Menunggu review"
                      : cp.status === "draft_approved" ||
                        cp.status === "content_submitted" ||
                        cp.status === "completed"
                      ? "Disetujui BM"
                      : "Belum dikirim"}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Kirim link draft atau preview (Google Drive / IG) ke BM. Jangan
                  kirim link final sebelum status review disetujui.
                </p>

                <div>
                  <label className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    LINK PREVIEW / DRAFT
                  </label>
                  <input
                    value={wsDraftLink}
                    onChange={(e) => setWsDraftLink(e.target.value)}
                    disabled={!isMember}
                    placeholder="https://drive.google.com/... atau link preview"
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-[#FAFAF8] px-4 py-2.5 text-xs text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
                  />
                </div>

                {cp.status === "review_draft" && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2 text-xs font-medium text-[#00338D]">
                    Terkirim — menunggu pengecekan BM.
                  </div>
                )}
                {(cp.status === "draft_approved" ||
                  cp.status === "content_submitted" ||
                  cp.status === "completed") && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
                    ✓ Draft disetujui BM. Sekarang unggah link final setelah
                    tayang.
                  </div>
                )}

                {isMember && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        if (!wsDraftLink.trim()) return;
                        submitDraftForReview(cp.id, wsDraftLink.trim());
                        setWsNotice("Link draft dikirim untuk review BM.");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#00338D] px-5 py-2 text-xs font-bold text-white hover:bg-[#00266B] cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Kirim untuk review</span>
                    </button>
                  </div>
                )}
              </div>
                  )}

              {/* 05: Tautan final */}
                  {activeStage === 5 && (
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      05
                    </span>
                    <Link2 className="h-4 w-4 text-[#00338D]" />
                    <h3 className="text-sm font-bold text-slate-900">
                      Tautan final
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {cp.submission ? "Sudah tayang" : "Belum tayang"}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Setelah disetujui BM dan tayang di Instagram, kirim URL post
                  final sebagai bukti.
                </p>

                <div>
                  <label className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    LINK POST INSTAGRAM
                  </label>
                  <input
                    value={wsFinalLink}
                    onChange={(e) => setWsFinalLink(e.target.value)}
                    disabled={!isMember}
                    placeholder="https://instagram.com/p/..."
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-[#FAFAF8] px-4 py-2.5 text-xs text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
                  />
                </div>

                {cp.submission && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
                    ✓ Konten tayang · insight wajib dikirim H+7.
                  </div>
                )}

                {isMember && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        if (!wsFinalLink.trim()) return;
                        submitFinalContent(cp.id, {
                          contentLink: wsFinalLink.trim(),
                          caption: cp.theme || cp.teamName,
                        });
                        setWsNotice(
                          "Link post final berhasil dikirim! Jangan lupa input Insight H+7."
                        );
                        setActiveStage(6);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#00338D] px-5 py-2 text-xs font-bold text-white hover:bg-[#00266B] cursor-pointer"
                    >
                      <span>Kirim link final</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
                  )}

              {/* 06: Insight konten · H+7 */}
                  {activeStage === 6 && (
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      06
                    </span>
                    <TrendingUp className="h-4 w-4 text-[#00338D]" />
                    <h3 className="text-sm font-bold text-slate-900">
                      Insight konten &middot; H+7
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {cp.insight ? "Insight terkumpul" : "Menunggu H+7"}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Kumpulkan insight H+7 (Reach, Impresi, Engagement) dan link
                  screenshot sebagai bahan evaluasi tim &amp; konten.
                </p>

                <div>
                  <label className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    LINK SCREENSHOT / FILE INSIGHT (OPSIONAL)
                  </label>
                  <input
                    value={wsInsightLink}
                    onChange={(e) => setWsInsightLink(e.target.value)}
                    disabled={!isMember}
                    placeholder="https://drive.google.com/file/d/..."
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-[#FAFAF8] px-4 py-2.5 text-xs text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">
                      Reach
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={wsReach}
                      onChange={(e) => setWsReach(e.target.value)}
                      disabled={!isMember}
                      placeholder="15000"
                      className="mt-1 w-full rounded-2xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-xs text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">
                      Impresi
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={wsImpressions}
                      onChange={(e) => setWsImpressions(e.target.value)}
                      disabled={!isMember}
                      placeholder="12150"
                      className="mt-1 w-full rounded-2xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-xs text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">
                      Engagement
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={wsEngagement}
                      onChange={(e) => setWsEngagement(e.target.value)}
                      disabled={!isMember}
                      placeholder="684"
                      className="mt-1 w-full rounded-2xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-xs text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {cp.insight && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
                    ✓ Insight H+7 terkumpul ({cp.insight.reach.toLocaleString("id-ID")} reach ·{" "}
                    {cp.insight.impressions.toLocaleString("id-ID")} impresi ·{" "}
                    {cp.insight.engagement.toLocaleString("id-ID")} engagement).
                  </div>
                )}

                {isMember && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        submitContentInsight(cp.id, {
                          screenshotLink: wsInsightLink.trim() || undefined,
                          reach: Number(wsReach) || 0,
                          impressions: Number(wsImpressions) || 0,
                          engagement: Number(wsEngagement) || 0,
                        });
                        setWsNotice(
                          `Insight H+7 berhasil dikirim! (+${cp.pointsReward} poin keaktifan untuk anggota tim)`
                        );
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#00338D] px-5 py-2 text-xs font-bold text-white hover:bg-[#00266B] cursor-pointer"
                    >
                      <span>Kirim insight</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
                  )}
                </div>

                {/* Right Sidebar: ANGGOTA KELOMPOK */}
                <aside className="lg:col-span-4">
                  <div className="sticky top-24 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        ANGGOTA KELOMPOK
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {members.length} orang
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900">
                      {cp.teamName}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pb-1">
                      {members.map((m) => (
                        <span
                          key={m.id}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 text-[10px] font-bold text-[#00338D]"
                          title={m.fullName}
                        >
                          {m.avatarInitials}
                        </span>
                      ))}
                    </div>

                    <div className="space-y-1.5 border-t border-slate-100 pt-3">
                      {members.map((m) => (
                        <div
                          key={m.id}
                          className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-xs hover:bg-[#FAFAF8]"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-700">
                              {m.avatarInitials}
                            </span>
                            <span className="truncate font-medium text-slate-800">
                              {m.fullName}
                            </span>
                          </div>
                          {m.id === currentUser.id && (
                            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#00338D]">
                              kamu
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          );
        })()
      ) : omfcTab === "review_bm" && isManager ? (
        /* VIEW B: REVIEW BM (Antrean Konsep + Review Konten) */
        <div className="space-y-6">
          {/* 01 · SEBELUM PRODUKSI */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                01 &middot; Antrean Konsep{" "}
                <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[11px] text-amber-800">
                  {conceptQueue.length}
                </span>
              </h2>
              <span className="text-[11px] text-slate-500">
                Periksa hook, format, CTA, dan sumber
              </span>
            </div>

            {conceptQueue.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-8 text-center text-xs text-slate-400">
                Antrean konsep kosong — semua konsep sudah ditinjau.
              </div>
            ) : (
              <div className="space-y-3">
                {conceptQueue.map((cp) => (
                  <div
                    key={cp.id}
                    className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#00338D]">
                          {cp.teamName}
                        </p>
                        <h3 className="text-sm font-bold text-slate-900">
                          {cp.theme || "Tema menyusul"}
                        </h3>
                      </div>
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                        Menunggu
                      </span>
                    </div>

                    <blockquote className="rounded-2xl border border-slate-100 bg-[#FAFAF8] p-3.5 text-xs italic text-slate-700">
                      &ldquo;{cp.brief?.summary}&rdquo;
                    </blockquote>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => openWorkspace(cp)}
                        className="text-xs font-semibold text-[#00338D] hover:underline cursor-pointer"
                      >
                        Buka workspace tim &rarr;
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            reviewContentBrief(
                              cp.id,
                              "revision",
                              "Mohon perbaiki alur konsep dan CTA."
                            )
                          }
                          className="rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                        >
                          Minta revisi
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            reviewContentBrief(
                              cp.id,
                              "brief_acc",
                              "Konsep disetujui! Gas lanjut ke produksi."
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-[#00338D] px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Setujui</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 02 · SEBELUM TAYANG */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                02 &middot; Review Konten (Draft / Preview){" "}
                <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[11px] text-amber-800">
                  {draftQueue.length}
                </span>
              </h2>
              <span className="text-[11px] text-slate-500">
                Pastikan konten siap dilihat publik
              </span>
            </div>

            {draftQueue.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-8 text-center text-xs text-slate-400">
                Belum ada link draft untuk direview.
              </div>
            ) : (
              <div className="space-y-3">
                {draftQueue.map((cp) => (
                  <div
                    key={cp.id}
                    className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#00338D]">
                          {cp.teamName}
                        </p>
                        <h3 className="text-sm font-bold text-slate-900">
                          {cp.theme || "Tema menyusul"}
                        </h3>
                      </div>
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                        Menunggu
                      </span>
                    </div>

                    {cp.draftReview?.previewLink && (
                      <a
                        href={cp.draftReview.previewLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-xs font-semibold text-[#00338D] hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>{cp.draftReview.previewLink}</span>
                      </a>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => openWorkspace(cp)}
                        className="text-xs font-semibold text-[#00338D] hover:underline cursor-pointer"
                      >
                        Buka workspace tim &rarr;
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            reviewContentDraft(
                              cp.id,
                              "brief_acc",
                              "Mohon perbaiki visual/audio pada draft."
                            )
                          }
                          className="rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                        >
                          Minta revisi
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            reviewContentDraft(
                              cp.id,
                              "draft_approved",
                              "Draft disetujui BM. Silakan upload link final."
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-[#00338D] px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Setujui</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : omfcTab === "penilaian_bm" && isManager ? (
        /* VIEW C: PENILAIAN BM (30% Insight + 25% Kualitas + 25% Materi + 20% Ketepatan) */
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  INPUT NILAI BM
                </p>
                <h2 className="text-base font-bold text-slate-900">
                  {evalProject?.teamName ?? "Pilih Kelompok"}
                </h2>
              </div>
              <select
                value={evalProject?.id ?? ""}
                onChange={(e) => {
                  const next = visibleProjects.find(
                    (p) => p.id === e.target.value
                  );
                  setEvalProjectId(e.target.value);
                  setEvalSavedNotice(null);
                  if (next?.bmEvaluation) {
                    setEvalInsight(next.bmEvaluation.insightScore);
                    setEvalQuality(next.bmEvaluation.qualityScore);
                    setEvalMaterial(next.bmEvaluation.materialScore);
                    setEvalTimeliness(next.bmEvaluation.timelinessScore);
                  }
                }}
                className="rounded-full border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-xs font-semibold text-slate-700"
              >
                {visibleProjects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.teamName} {p.theme ? `— ${p.theme}` : ""}
                  </option>
                ))}
              </select>
            </div>

            <p className="rounded-2xl bg-[#FAFAF8] px-3.5 py-2 text-[11px] text-slate-500">
              Rumus nilai akhir: <strong>Insight/viral × 30%</strong> +{" "}
              <strong>Kualitas konten × 25%</strong> +{" "}
              <strong>Kesesuaian materi × 25%</strong> +{" "}
              <strong>Ketepatan waktu × 20%</strong>.
            </p>

            <div className="space-y-3">
              {[
                {
                  label: "Insight / viral",
                  sub: "Nilai indikator menurut data insight & performa konten",
                  weight: "30%",
                  val: evalInsight,
                  setVal: setEvalInsight,
                },
                {
                  label: "Kualitas konten",
                  sub: "Nilai kualitas produksi dan penyajian konten",
                  weight: "25%",
                  val: evalQuality,
                  setVal: setEvalQuality,
                },
                {
                  label: "Kesesuaian materi",
                  sub: "Nilai akurasi serta kesesuaian materi dengan tema",
                  weight: "25%",
                  val: evalMaterial,
                  setVal: setEvalMaterial,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-[#FAFAF8] p-3.5"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {row.label}
                    </p>
                    <p className="text-[11px] text-slate-500">{row.sub}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={row.val}
                      onChange={(e) =>
                        row.setVal(
                          Math.min(100, Math.max(0, Number(e.target.value) || 0))
                        )
                      }
                      className="w-16 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-center font-mono text-xs font-bold text-slate-900"
                    />
                    <span className="font-mono text-xs font-bold text-slate-500">
                      {row.weight}
                    </span>
                  </div>
                </div>
              ))}

              {/* Ketepatan waktu (20%) */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-[#FAFAF8] p-3.5">
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    Ketepatan waktu
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Tepat waktu 100 · Terlambat 80 · Tidak mengumpulkan 0
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={evalTimeliness}
                    onChange={(e) => setEvalTimeliness(Number(e.target.value))}
                    className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs font-bold text-slate-900"
                  >
                    <option value={100}>100 (Tepat waktu)</option>
                    <option value={80}>80 (Terlambat)</option>
                    <option value={0}>0 (Tidak kumpul)</option>
                  </select>
                  <span className="font-mono text-xs font-bold text-slate-500">
                    20%
                  </span>
                </div>
              </div>
            </div>

            {evalSavedNotice && (
              <p className="text-xs font-semibold text-emerald-700">
                {evalSavedNotice}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                disabled={!evalProject}
                onClick={() => {
                  if (!evalProject) return;
                  saveBmEvaluation(evalProject.id, {
                    insightScore: evalInsight,
                    qualityScore: evalQuality,
                    materialScore: evalMaterial,
                    timelinessScore: evalTimeliness,
                  });
                  setEvalSavedNotice(
                    `Nilai BM untuk ${evalProject.teamName} tersimpan (${liveFinalScore} — ${livePredicate}).`
                  );
                }}
                className="rounded-full bg-[#00338D] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#00266B] cursor-pointer"
              >
                Simpan Nilai BM
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs space-y-4 lg:col-span-5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              HASIL KELOMPOK
            </p>
            <div className="rounded-2xl bg-[#00338D] p-5 text-white">
              <p className="text-xs text-blue-100">Nilai Akhir Kalkulasi</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono text-4xl font-extrabold">
                  {liveFinalScore}
                </span>
                <span className="text-xs font-bold text-blue-200">/ 100</span>
              </div>
              <span className="mt-3 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white">
                Predikat: {livePredicate}
              </span>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-[#FAFAF8] p-4 text-xs text-slate-600 space-y-1.5">
              <p className="font-bold text-slate-800">Ambang Predikat:</p>
              <p>&bull; Sangat baik: &ge; 80</p>
              <p>&bull; Baik: &ge; 75</p>
              <p>&bull; Cukup: &ge; 60</p>
              <p>&bull; Perlu evaluasi: &lt; 60</p>
            </div>
          </div>
        </div>
      ) : omfcTab === "insight" ? (
        /* VIEW D: REKAP INSIGHT OMFC */
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-3xl bg-[#00338D] p-5 text-white shadow-sm">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-blue-200">
                TOTAL REACH &middot; DATA TERKUMPUL
              </p>
              <p className="mt-2 font-mono text-3xl font-extrabold">
                {totalReach.toLocaleString("id-ID")}
              </p>
              <p className="mt-1 text-[11px] text-blue-100">
                Akun unik tercapai
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs">
              <p className="text-xs font-semibold text-slate-500">
                Total Impresi
              </p>
              <p className="mt-2 font-mono text-3xl font-extrabold text-slate-900">
                {totalImpressions.toLocaleString("id-ID")}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Dari tim yang masuk insight
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs">
              <p className="text-xs font-semibold text-slate-500">
                Insight Diterima
              </p>
              <p className="mt-2 font-mono text-3xl font-extrabold text-emerald-600">
                {insightCount} / {visibleProjects.length}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Target pengumpulan H+7
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs lg:col-span-7 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Rekap Insight Per Kelompok
              </h3>
              {insightCount === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-[#FAFAF8] py-8 text-center text-xs text-slate-400">
                  Belum ada insight H+7 yang masuk. Buka salah satu tim untuk
                  mengisi form insight.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {visibleProjects
                    .filter((cp) => Boolean(cp.insight))
                    .map((cp) => (
                      <div
                        key={cp.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-[#FAFAF8] p-3.5"
                      >
                        <div>
                          <p className="text-xs font-bold text-[#00338D]">
                            {cp.teamName}
                          </p>
                          <p className="text-xs font-semibold text-slate-800">
                            {cp.theme || "Tema menyusul"}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 font-mono text-xs">
                          <span>
                            Reach:{" "}
                            <strong>
                              {cp.insight?.reach.toLocaleString("id-ID")}
                            </strong>
                          </span>
                          <span>
                            Impresi:{" "}
                            <strong>
                              {cp.insight?.impressions.toLocaleString("id-ID")}
                            </strong>
                          </span>
                          <span>
                            Eng:{" "}
                            <strong>
                              {cp.insight?.engagement.toLocaleString("id-ID")}
                            </strong>
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs lg:col-span-5 space-y-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#00338D]" />
                <h3 className="text-sm font-bold text-slate-900">
                  Indikator Penilaian BM
                </h3>
              </div>
              <div className="space-y-2.5 text-xs">
                {[
                  { label: "Insight / viral", pct: 30 },
                  { label: "Kualitas konten", pct: 25 },
                  { label: "Kesesuaian materi", pct: 25 },
                  { label: "Ketepatan waktu", pct: 20 },
                ].map((ind) => (
                  <div key={ind.label}>
                    <div className="flex justify-between font-semibold text-slate-700">
                      <span>{ind.label}</span>
                      <span className="font-mono text-[#00338D]">
                        {ind.pct}%
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        style={{ width: `${ind.pct * 2.5}%` }}
                        className="h-full rounded-full bg-[#00338D]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* VIEW E: TIM & ALUR KONTEN (Roster Search + Row Cards matching Design Brief Page 2) */
        <div className="space-y-4">
          {isManager && (
            <div className="flex items-center gap-5 border-b border-slate-200/80 overflow-x-auto no-scrollbar">
              {[
                {
                  id: "all" as const,
                  label: "Semua Team",
                  count: visibleProjects.length,
                },
                {
                  id: "mine" as const,
                  label: "Team Saya",
                  count: visibleProjects.filter((cp) =>
                    cp.memberIds.includes(currentUser.id)
                  ).length,
                },
                {
                  id: "needs_review" as const,
                  label: "Perlu Review BM",
                  count: totalReviewQueue,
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
                      active
                        ? "text-[#00338D]"
                        : "text-slate-500 hover:text-slate-800"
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
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 35,
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Roster Search Bar (Page 2 style) */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={rosterSearch}
                onChange={(e) => setRosterSearch(e.target.value)}
                placeholder="Cari nama anggota atau tema..."
                className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pr-10 pl-11 text-xs text-slate-900 shadow-2xs focus:border-[#00338D] focus:outline-none sm:text-sm"
              />
              {rosterSearch && (
                <button
                  type="button"
                  onClick={() => setRosterSearch("")}
                  aria-label="Hapus pencarian"
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <span className="shrink-0 font-mono text-[11px] font-semibold text-slate-500">
              {rosterFilteredProjects.length} kelompok
            </span>
          </div>

          {/* Roster Row Cards (Page 2 style) */}
          {rosterFilteredProjects.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center">
              <Film className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2.5 text-sm font-bold text-slate-700">
                Belum ada kelompok yang cocok
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {isManager
                  ? "Klik 'Bentuk Team' atau 'Generate Banyak Team' untuk membuat kelompok baru."
                  : "Coba kata kunci lain atau tunggu pembagian kelompok dari BM."}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {rosterFilteredProjects.map((cp, idx) => {
                const badge = statusBadge(cp);
                const members = state.users.filter((u) =>
                  cp.memberIds.includes(u.id)
                );
                const klpNumber = String(idx + 1).padStart(2, "0");
                const previewNames = members
                  .slice(0, 3)
                  .map((m) => m.fullName)
                  .join(" · ");
                const extraCount = Math.max(0, members.length - 3);

                return (
                  <div
                    key={cp.id}
                    onClick={() => {
                      setCopiedList(false);
                      setPreviewProjectId(cp.id);
                    }}
                    className="group flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs transition-all hover:border-[#00338D]/40 hover:shadow-sm sm:flex-row sm:items-center cursor-pointer"
                  >
                    <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
                      <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-blue-50 text-[#00338D]">
                        <span className="font-mono text-[9px] font-bold uppercase leading-none text-blue-500">
                          KLP
                        </span>
                        <span className="mt-0.5 font-mono text-base font-extrabold leading-none">
                          {klpNumber}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-sm font-bold text-slate-900">
                            {cp.theme || `${cp.teamName} (Tema menyusul)`}
                          </h3>
                          <span className="font-mono text-[10px] font-bold uppercase text-slate-400">
                            {cp.teamName}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {cp.briefDeadline
                            ? `Brief: ${formatDateID(cp.briefDeadline)}`
                            : "Brief menyusul"}
                          {cp.bmEvaluation
                            ? ` · Nilai BM: ${cp.bmEvaluation.finalScore}`
                            : ""}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-600">
                          <Users className="mr-1 inline h-3 w-3 text-slate-400" />
                          {previewNames}
                          {extraCount > 0 ? ` + ${extraCount} anggota` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                      <div className="text-left sm:text-right">
                        <p className="text-xs font-bold text-slate-900">
                          {cp.contentDeadline
                            ? formatDateID(cp.contentDeadline)
                            : "Jadwal menyusul"}
                        </p>
                        <span
                          className={cn(
                            "mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                            badge.cls
                          )}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#00338D]" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Team Preview Modal (Page 3 Top style: Member list + Salin daftar + Buka alur tim) */}
      <ResponsiveModal
        open={Boolean(previewProject)}
        onClose={() => setPreviewProjectId(null)}
        title={previewProject?.theme || previewProject?.teamName || "Detail Kelompok"}
        subtitle={
          previewProject
            ? `${previewProject.teamName} • ${
                previewProject.contentDeadline
                  ? `Posting ${formatDateID(previewProject.contentDeadline)}`
                  : "Jadwal tayang menyusul"
              }`
            : undefined
        }
      >
        {previewProject && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              {state.users
                .filter((u) => previewProject.memberIds.includes(u.id))
                .map((m) => (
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
                    {m.id === currentUser.id && (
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
                  onClick={() => {
                    const names = state.users
                      .filter((u) => previewProject.memberIds.includes(u.id))
                      .map((m) => m.fullName)
                      .join(", ");
                    navigator.clipboard?.writeText(
                      `${previewProject.teamName}: ${names}`
                    );
                    setCopiedList(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{copiedList ? "Tersalin!" : "Salin daftar"}</span>
                </button>
                {isManager && (
                  <button
                    type="button"
                    onClick={() => {
                      const cp = previewProject;
                      setPreviewProjectId(null);
                      setOpenThemeId(cp.id);
                      setEditThemeText(cp.theme ?? "");
                      setEditThemeDesc(cp.description ?? "");
                      setEditBriefDeadline(
                        cp.briefDeadline ? cp.briefDeadline.slice(0, 10) : ""
                      );
                      setEditContentDeadline(
                        cp.contentDeadline ? cp.contentDeadline.slice(0, 10) : ""
                      );
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#00338D] hover:text-[#00338D] cursor-pointer"
                  >
                    <PencilLine className="h-3.5 w-3.5" />
                    <span>Atur Tema</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  const cp = previewProject;
                  setPreviewProjectId(null);
                  openWorkspace(cp);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#00338D] px-5 py-2 text-xs font-bold text-white hover:bg-[#00266B] cursor-pointer"
              >
                <span>Buka alur tim</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </ResponsiveModal>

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
