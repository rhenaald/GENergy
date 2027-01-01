"use client";

import { useMemo, useState } from "react";
import { Plus, Sparkles } from "lucide-react";
import { useGenbi } from "@/context/GenbiContext";
import { canManageContent, canViewContentProject } from "@/lib/utils";
import { BatchGeneratorModal } from "../components/BatchGeneratorModal";
import { BriefModal } from "../components/BriefModal";
import { CreateTeamModal } from "../components/CreateTeamModal";
import { FinalSubmitModal } from "../components/FinalSubmitModal";
import { OmfcEvaluationBmPanel } from "../components/OmfcEvaluationBmPanel";
import { OmfcInsightPanel } from "../components/OmfcInsightPanel";
import { OmfcReviewBmPanel } from "../components/OmfcReviewBmPanel";
import { OmfcRosterPanel } from "../components/OmfcRosterPanel";
import { OmfcTabs } from "../components/OmfcTabs";
import { OmfcWorkspaceView } from "../components/OmfcWorkspaceView";
import { ReviewBriefModal } from "../components/ReviewBriefModal";
import { TeamPreviewModal } from "../components/TeamPreviewModal";
import { ThemeDeadlineModal } from "../components/ThemeDeadlineModal";
import type { ContentFilter, OmfcTab } from "../types/content.types";

type ActiveProjectModal =
  | { type: "theme" | "brief" | "review" | "final"; projectId: string }
  | null;

export function ContentView() {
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
  const [previewProjectId, setPreviewProjectId] = useState<string | null>(null);
  const [filter, setFilter] = useState<ContentFilter>("all");
  const [showCreate, setShowCreate] = useState(false);
  const [showBatch, setShowBatch] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveProjectModal>(null);

  const visibleProjects = state.contentProjects.filter((cp) =>
    canViewContentProject(cp, currentUser)
  );
  const filteredProjects = visibleProjects.filter((cp) => {
    if (!isManager) return true;
    if (filter === "mine") return cp.memberIds.includes(currentUser.id);
    if (filter === "needs_review") {
      return (
        cp.status === "review_brief" ||
        cp.status === "review_draft" ||
        cp.status === "content_submitted"
      );
    }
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

  const conceptQueue = visibleProjects.filter(
    (cp) => cp.status === "review_brief"
  );
  const draftQueue = visibleProjects.filter(
    (cp) => cp.status === "review_draft"
  );
  const insightCount = visibleProjects.filter((cp) =>
    Boolean(cp.insight)
  ).length;

  const activeWorkspace =
    visibleProjects.find((cp) => cp.id === activeWorkspaceId) ?? null;
  const previewProject =
    visibleProjects.find((cp) => cp.id === previewProjectId) ?? null;
  const activeProject = activeModal
    ? state.contentProjects.find((cp) => cp.id === activeModal.projectId) ?? null
    : null;

  const closeModal = () => setActiveModal(null);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Team Konten (OMFC)
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            {isManager
              ? "Kelola tim, review konsep & draft konten, penilaian BM, dan rekap insight."
              : "Alur kolaborasi: Konsep & Brief → Produksi & Presensi → Review BM → Tautan Final → Insight H+7."}
          </p>
        </div>

        {activeWorkspace ? (
          <select
            aria-label="Pindah kelompok"
            value={activeWorkspace.id}
            onChange={(e) => setActiveWorkspaceId(e.target.value)}
            className="w-fit rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-2xs focus:border-[#00338D] focus:outline-none"
          >
            {visibleProjects.map((cp) => (
              <option key={cp.id} value={cp.id}>
                {cp.teamName}
                {cp.theme ? ` — ${cp.theme.slice(0, 24)}` : ""}
              </option>
            ))}
          </select>
        ) : (
          isManager && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowBatch(true)}
                className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-[#00338D] hover:text-[#00338D]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#00338D]" />
                <span>Generate Banyak Team</span>
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full bg-[#00338D] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#00266B]"
              >
                <Plus className="h-4 w-4" />
                <span>Bentuk Team</span>
              </button>
            </div>
          )
        )}
      </div>

      {!activeWorkspace && (
        <OmfcTabs
          activeTab={omfcTab}
          isManager={isManager}
          totalTeams={visibleProjects.length}
          reviewQueueCount={conceptQueue.length + draftQueue.length}
          insightCount={insightCount}
          onTabChange={setOmfcTab}
        />
      )}

      {activeWorkspace ? (
        <OmfcWorkspaceView
          key={activeWorkspace.id}
          project={activeWorkspace}
          users={state.users}
          currentUserId={currentUser.id}
          isManager={isManager}
          onBack={() => setActiveWorkspaceId(null)}
          onEditTheme={(project) =>
            setActiveModal({ type: "theme", projectId: project.id })
          }
          onSubmitBrief={submitContentBrief}
          onSaveAttendance={saveProductionAttendance}
          onSubmitDraft={submitDraftForReview}
          onSubmitFinal={submitFinalContent}
          onSubmitInsight={submitContentInsight}
        />
      ) : omfcTab === "review_bm" && isManager ? (
        <OmfcReviewBmPanel
          conceptQueue={conceptQueue}
          draftQueue={draftQueue}
          onOpenWorkspace={(project) => setActiveWorkspaceId(project.id)}
          onReviewConcept={reviewContentBrief}
          onReviewDraft={reviewContentDraft}
        />
      ) : omfcTab === "penilaian_bm" && isManager ? (
        <OmfcEvaluationBmPanel
          projects={visibleProjects}
          onSaveEvaluation={saveBmEvaluation}
        />
      ) : omfcTab === "insight" ? (
        <OmfcInsightPanel projects={visibleProjects} />
      ) : (
        <OmfcRosterPanel
          visibleProjects={visibleProjects}
          filteredProjects={filteredProjects}
          users={state.users}
          currentUserId={currentUser.id}
          isManager={isManager}
          filter={filter}
          onFilterChange={setFilter}
          onSelectProject={(project) => setPreviewProjectId(project.id)}
        />
      )}

      <TeamPreviewModal
        project={previewProject}
        users={state.users}
        currentUserId={currentUser.id}
        isManager={isManager}
        onClose={() => setPreviewProjectId(null)}
        onEditTheme={(project) =>
          setActiveModal({ type: "theme", projectId: project.id })
        }
        onOpenWorkspace={(project) => setActiveWorkspaceId(project.id)}
      />

      <CreateTeamModal
        open={isManager && showCreate}
        users={state.users}
        divisions={state.divisions}
        activeTeamByUser={activeTeamByUser}
        onClose={() => setShowCreate(false)}
        onCreate={createContentProject}
      />

      <ThemeDeadlineModal
        project={
          isManager && activeModal?.type === "theme" ? activeProject : null
        }
        onClose={closeModal}
        onUpdate={updateContentTheme}
      />

      <BriefModal
        project={activeModal?.type === "brief" ? activeProject : null}
        onClose={closeModal}
        onSubmitBrief={submitContentBrief}
      />

      <ReviewBriefModal
        project={
          isManager && activeModal?.type === "review" ? activeProject : null
        }
        onClose={closeModal}
        onDecision={reviewContentBrief}
      />

      <FinalSubmitModal
        project={activeModal?.type === "final" ? activeProject : null}
        onClose={closeModal}
        onSubmitFinal={submitFinalContent}
      />

      <BatchGeneratorModal
        open={isManager && showBatch}
        users={state.users}
        divisions={state.divisions}
        activeTeamByUser={activeTeamByUser}
        onClose={() => setShowBatch(false)}
        onSaveBatch={createContentProjectsBatch}
      />
    </div>
  );
}
