"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Film, Plus, Sparkles } from "lucide-react";
import { useGenbi } from "@/context/GenbiContext";
import { canManageContent, canViewContentProject } from "@/lib/utils";
import type { ContentProject } from "@/types/genbi";
import { BatchGeneratorModal } from "../components/BatchGeneratorModal";
import { BriefModal } from "../components/BriefModal";
import { ContentFilterTabs } from "../components/ContentFilterTabs";
import { ContentProjectCard } from "../components/ContentProjectCard";
import { CreateTeamModal } from "../components/CreateTeamModal";
import { FinalSubmitModal } from "../components/FinalSubmitModal";
import { ReviewBriefModal } from "../components/ReviewBriefModal";
import { ThemeDeadlineModal } from "../components/ThemeDeadlineModal";
import type { BatchBucket, ContentFilter } from "../types/content.types";

export function ContentView() {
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
  const [pointsReward, setPointsReward] = useState(20);
  const [pickerNotice, setPickerNotice] = useState<string | null>(null);
  const [batchPreview, setBatchPreview] = useState<BatchBucket[]>([]);

  const [openThemeId, setOpenThemeId] = useState<string | null>(null);
  const [editThemeText, setEditThemeText] = useState("");
  const [editThemeDesc, setEditThemeDesc] = useState("");
  const [editBriefDeadline, setEditBriefDeadline] = useState("");
  const [editContentDeadline, setEditContentDeadline] = useState("");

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

  const activeThemeProject =
    state.contentProjects.find((cp) => cp.id === openThemeId) ?? null;
  const activeBriefProject =
    state.contentProjects.find((cp) => cp.id === openBriefId) ?? null;
  const activeReviewProject =
    state.contentProjects.find((cp) => cp.id === openReviewId) ?? null;
  const activeContentProject =
    state.contentProjects.find((cp) => cp.id === openContentId) ?? null;

  const handleOpenEditTheme = (cp: ContentProject) => {
    setOpenThemeId(cp.id);
    setEditThemeText(cp.theme ?? "");
    setEditThemeDesc(cp.description ?? "");
    setEditBriefDeadline(cp.briefDeadline ? cp.briefDeadline.slice(0, 10) : "");
    setEditContentDeadline(
      cp.contentDeadline ? cp.contentDeadline.slice(0, 10) : ""
    );
  };

  const handleOpenBrief = (cp: ContentProject) => {
    setOpenBriefId(cp.id);
    setBriefSummary(cp.brief?.summary ?? "");
    setBriefPlatform(cp.brief?.targetPlatform ?? "Instagram Reels & Carousel");
    setBriefRef(cp.brief?.refLink ?? "");
    setBriefFile(cp.brief?.fileName ?? "");
  };

  const handleOpenReview = (cp: ContentProject) => {
    setOpenReviewId(cp.id);
    setReviewFeedback(
      "Brief disetujui! Silakan lanjutkan ke tahap produksi konten."
    );
  };

  const handleOpenFinalSubmit = (cp: ContentProject) => {
    setOpenContentId(cp.id);
    setContentLink("");
    setContentCaption("");
    setContentFile("");
  };

  const handleUpdateTheme = (e: FormEvent<HTMLFormElement>) => {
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

  const handleBriefSubmit = (e: FormEvent<HTMLFormElement>) => {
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

  const handleFinalSubmit = (e: FormEvent<HTMLFormElement>) => {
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

  return (
    <div className="space-y-5 sm:space-y-6">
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

      {isManager && (
        <ContentFilterTabs
          visibleProjects={visibleProjects}
          currentUserId={currentUser.id}
          activeFilter={filter}
          onFilterChange={setFilter}
        />
      )}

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
          {filteredProjects.map((cp) => (
            <ContentProjectCard
              key={cp.id}
              project={cp}
              members={state.users.filter((u) => cp.memberIds.includes(u.id))}
              currentUserId={currentUser.id}
              isManager={isManager}
              onEditTheme={handleOpenEditTheme}
              onOpenBrief={handleOpenBrief}
              onOpenReview={handleOpenReview}
              onOpenFinalSubmit={handleOpenFinalSubmit}
              onComplete={completeContentProject}
            />
          ))}
        </div>
      )}

      <CreateTeamModal
        open={isManager && showCreate}
        users={state.users}
        divisions={state.divisions}
        activeTeamByUser={activeTeamByUser}
        pointsReward={pointsReward}
        pickerNotice={pickerNotice}
        onPointsRewardChange={setPointsReward}
        onPickerNoticeChange={setPickerNotice}
        onClose={() => setShowCreate(false)}
        onCreate={createContentProject}
      />

      <ThemeDeadlineModal
        project={isManager ? activeThemeProject : null}
        themeText={editThemeText}
        themeDesc={editThemeDesc}
        briefDeadline={editBriefDeadline}
        contentDeadline={editContentDeadline}
        onThemeTextChange={setEditThemeText}
        onThemeDescChange={setEditThemeDesc}
        onBriefDeadlineChange={setEditBriefDeadline}
        onContentDeadlineChange={setEditContentDeadline}
        onClose={() => setOpenThemeId(null)}
        onSubmit={handleUpdateTheme}
      />

      <BriefModal
        project={activeBriefProject}
        summary={briefSummary}
        platform={briefPlatform}
        refLink={briefRef}
        fileName={briefFile}
        onSummaryChange={setBriefSummary}
        onPlatformChange={setBriefPlatform}
        onRefLinkChange={setBriefRef}
        onFileNameChange={setBriefFile}
        onClose={() => setOpenBriefId(null)}
        onSubmit={handleBriefSubmit}
      />

      <ReviewBriefModal
        project={isManager ? activeReviewProject : null}
        feedback={reviewFeedback}
        onFeedbackChange={setReviewFeedback}
        onClose={() => setOpenReviewId(null)}
        onDecision={reviewContentBrief}
      />

      <FinalSubmitModal
        project={activeContentProject}
        contentLink={contentLink}
        caption={contentCaption}
        fileName={contentFile}
        onContentLinkChange={setContentLink}
        onCaptionChange={setContentCaption}
        onFileNameChange={setContentFile}
        onClose={() => setOpenContentId(null)}
        onSubmit={handleFinalSubmit}
      />

      <BatchGeneratorModal
        open={isManager && showBatch}
        users={state.users}
        divisions={state.divisions}
        activeTeamByUser={activeTeamByUser}
        pointsReward={pointsReward}
        batchPreview={batchPreview}
        onBatchPreviewChange={setBatchPreview}
        onClose={() => setShowBatch(false)}
        onSaveBatch={createContentProjectsBatch}
      />
    </div>
  );
}
