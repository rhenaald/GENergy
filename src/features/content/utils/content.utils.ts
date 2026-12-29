import type { ContentProject, ContentStatus, User } from "@/types/genbi";
import type { BatchBucket, BatchNaming } from "../types/content.types";

export const CONTENT_STEPS: { key: string; label: string }[] = [
  { key: "team", label: "Team & Tema" },
  { key: "brief", label: "Upload Brief" },
  { key: "acc", label: "ACC Admin" },
  { key: "content", label: "Submit Konten" },
];

export function getStepIndex(status: ContentStatus): number {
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

export function getContentStatusBadge(status: ContentProject["status"]): {
  label: string;
  cls: string;
} {
  switch (status) {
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
