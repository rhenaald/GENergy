export type ContentFilter = "all" | "mine" | "needs_review";
export type BatchMode = "team_count" | "per_team";
export type BatchNaming = "number" | "alpha";

export interface BatchBucket {
  teamName: string;
  memberIds: string[];
}
