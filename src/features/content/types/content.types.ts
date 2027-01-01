export type ContentFilter = "all" | "mine" | "needs_review";
export type OmfcTab = "teams" | "review_bm" | "penilaian_bm" | "insight";
export type BatchMode = "team_count" | "per_team";
export type BatchNaming = "number" | "alpha";

export interface BatchBucket {
  teamName: string;
  memberIds: string[];
}
