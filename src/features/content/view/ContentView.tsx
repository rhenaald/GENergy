"use client";

import { useMemo, useState } from "react";
import { Film, Plus, Sparkles } from "lucide-react";
import { useGenbi } from "@/context/GenbiContext";
import { canManageContent, canViewContentProject } from "@/lib/utils";
import { BatchGeneratorModal } from "../components/BatchGeneratorModal";
import { BriefModal } from "../components/BriefModal";
import { ContentFilterTabs } from "../components/ContentFilterTabs";
import { ContentProjectCard } from "../components/ContentProjectCard";
import { CreateTeamModal } from "../components/CreateTeamModal";
import { FinalSubmitModal } from "../components/FinalSubmitModal";
import { ReviewBriefModal } from "../components/ReviewBriefModal";
import { ThemeDeadlineModal } from "../components/ThemeDeadlineModal";
import type { ContentFilter } from "../types/content.types";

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
    submitFinalContent,
    completeContentProject,
  } = useGenbi();

  const isManager = canManageContent(currentUser);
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

  const activeProject = activeModal
    ? state.contentProjects.find((cp) => cp.id === activeModal.projectId) ?? null
    : null;

  const closeModal = () => setActiveModal(null);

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
              onClick={() => setShowBatch(true)}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-[#00338D] hover:text-[#00338D] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#00338D]" />
              <span>Generate Banyak Team</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(true)}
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
              onEditTheme={(project) =>
                setActiveModal({ type: "theme", projectId: project.id })
              }
              onOpenBrief={(project) =>
                setActiveModal({ type: "brief", projectId: project.id })
              }
              onOpenReview={(project) =>
                setActiveModal({ type: "review", projectId: project.id })
              }
              onOpenFinalSubmit={(project) =>
                setActiveModal({ type: "final", projectId: project.id })
              }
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
