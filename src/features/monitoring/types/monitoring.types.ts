import type { Division, User } from "@/types/genbi";

export type StatusFilter = "all" | "high" | "mid" | "low";
export type MonitoringTab = "members" | "divisions";

export interface MemberStatItem {
  user: User;
  divisionName: string;
  hadirCount: number;
  taskCount: number;
  contentCount: number;
  prestasiCount: number;
  kesibukanCount: number;
  totalActivities: number;
  predicate: {
    label: string;
    tone: "emerald" | "blue" | "amber" | "slate";
  };
}

export interface DivisionChartItem {
  id: string;
  name: string;
  code: string;
  count: number;
  avgPoints: number;
}

export interface DivisionPerformanceItem {
  division: Division;
  memberCount: number;
  avgPoints: number;
  totalHadir: number;
  totalTasks: number;
  totalActivities: number;
  highCount: number;
  lowCount: number;
  topMember?: MemberStatItem;
}

export interface StatusBreakdownItem {
  key: "high" | "mid" | "low";
  label: string;
  count: number;
  pct: number;
  color: string;
  dotCls: string;
}

export interface StatusBreakdown {
  total: number;
  items: StatusBreakdownItem[];
}
