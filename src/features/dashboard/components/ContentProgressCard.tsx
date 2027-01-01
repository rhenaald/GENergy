"use client";

import { cn } from "@/lib/utils";
import type { MainTab } from "@/types/shared";
import type { ContentProject } from "@/types/genbi";

interface ContentProgressCardProps {
  projects: ContentProject[];
  onNavigate: (tab: MainTab) => void;
}

function getContentProgress(status: ContentProject["status"]): number {
  if (status === "completed") return 100;
  if (status === "content_submitted") return 88;
  if (status === "draft_approved") return 75;
  if (status === "review_draft") return 60;
  if (status === "brief_acc") return 48;
  if (status === "review_brief") return 32;
  return 16;
}

export function ContentProgressCard({
  projects,
  onNavigate,
}: ContentProgressCardProps) {
  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900">Progres Team Konten</h2>
        <button
          type="button"
          onClick={() => onNavigate("content")}
          className="text-xs font-semibold text-[#00338D] hover:underline cursor-pointer"
        >
          Kelola &rarr;
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {projects.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-200 bg-[#FAFAF8] p-4 text-center text-xs text-slate-500">
            Belum ada team konten yang ditugaskan kepada Anda.
          </p>
        ) : (
          projects.slice(0, 3).map((cp) => {
            const progress = getContentProgress(cp.status);
            return (
              <div
                key={cp.id}
                onClick={() => onNavigate("content")}
                className="rounded-2xl border border-slate-100 bg-[#FAFAF8] p-3.5 transition-colors hover:border-slate-300 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#00338D]">
                    {cp.teamName}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-slate-500">
                    {progress}%
                  </span>
                </div>
                <p className="mt-1 truncate text-xs text-slate-700">
                  {cp.theme}
                </p>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    style={{ width: `${progress}%` }}
                    className={cn(
                      "h-full rounded-full",
                      cp.status === "brief_acc" ||
                      cp.status === "draft_approved" ||
                      cp.status === "completed"
                        ? "bg-emerald-500"
                        : "bg-[#00338D]"
                    )}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
