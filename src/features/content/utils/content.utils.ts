import type { ContentProject, User } from "@/types/genbi";
import type { BatchBucket, BatchNaming } from "../types/content.types";

export const CONTENT_STEPS: { key: string; label: string }[] = [
  { key: "tema", label: "Tema" },
  { key: "konsep", label: "Konsep" },
  { key: "produksi", label: "Produksi" },
  { key: "review", label: "Review BM" },
  { key: "final", label: "Final" },
  { key: "insight", label: "Insight H+7" },
];

export function getStepIndex(cp: ContentProject): number {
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
    case "completed":
      return 6;
  }
}

export function getContentStatusBadge(status: ContentProject["status"]): {
  label: string;
  cls: string;
} {
  switch (status) {
    case "draft_brief":
      return {
        label: "Belum kirim konsep",
        cls: "bg-slate-100 text-slate-700",
      };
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
}

export function computeBmFinalScore(scores: {
  insightScore: number;
  qualityScore: number;
  materialScore: number;
  timelinessScore: number;
}): number {
  return Number(
    (
      scores.insightScore * 0.3 +
      scores.qualityScore * 0.25 +
      scores.materialScore * 0.25 +
      scores.timelinessScore * 0.2
    ).toFixed(1)
  );
}

export function getBmPredicate(finalScore: number): string {
  if (finalScore >= 80) return "Sangat baik";
  if (finalScore >= 75) return "Baik";
  if (finalScore >= 60) return "Cukup";
  return "Perlu evaluasi";
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function computeBatchBuckets({
  eligibleUsers,
  teamCount,
  prefix,
  naming,
  anchorDivision,
}: {
  eligibleUsers: User[];
  teamCount: number;
  prefix: string;
  naming: BatchNaming;
  anchorDivision: string;
}): BatchBucket[] {
  const safePrefix = prefix.trim() || "Team";
  const buckets: BatchBucket[] = Array.from({ length: teamCount }, (_, i) => {
    const suffix =
      naming === "alpha"
        ? String.fromCharCode(65 + (i % 26)) +
          (i >= 26 ? String(Math.floor(i / 26)) : "")
        : String(i + 1);
    return { teamName: `${safePrefix} ${suffix}`, memberIds: [] };
  });

  const anchorPool =
    anchorDivision !== "none"
      ? shuffleArray(
          eligibleUsers.filter((u) => u.divisionId === anchorDivision)
        )
      : [];
  const otherPool = shuffleArray(
    eligibleUsers.filter(
      (u) => anchorDivision === "none" || u.divisionId !== anchorDivision
    )
  );

  // Stage 1: Distribute anchor division round-robin
  anchorPool.forEach((u, idx) => {
    buckets[idx % teamCount].memberIds.push(u.id);
  });

  // Stage 2: Balance remaining members into the smallest bucket first
  otherPool.forEach((u) => {
    let smallestIdx = 0;
    for (let i = 1; i < buckets.length; i++) {
      if (buckets[i].memberIds.length < buckets[smallestIdx].memberIds.length) {
        smallestIdx = i;
      }
    }
    buckets[smallestIdx].memberIds.push(u.id);
  });

  return buckets;
}
