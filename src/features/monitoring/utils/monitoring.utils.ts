import { getPredicate } from "@/lib/utils";
import type { GenbiState } from "@/types/genbi";
import type {
  DivisionChartItem,
  DivisionPerformanceItem,
  MemberStatItem,
  StatusBreakdown,
} from "../types/monitoring.types";

export function buildMemberStats(state: GenbiState): MemberStatItem[] {
  return state.users.map((u) => {
    const div = state.divisions.find((d) => d.id === u.divisionId);
    const hadirCount = state.attendances.filter(
      (a) =>
        a.userId === u.id &&
        a.status === "hadir" &&
        a.verificationStatus === "approved"
    ).length;
    const taskSubs = state.taskSubmissions.filter((s) => s.userId === u.id);
    const contentTeams = state.contentProjects.filter((cp) =>
      cp.memberIds.includes(u.id)
    );
    const activities = state.activities.filter((act) => act.userId === u.id);

    return {
      user: u,
      divisionName: div?.name ?? "-",
      hadirCount,
      taskCount: taskSubs.length,
      contentCount: contentTeams.length,
      prestasiCount: activities.filter((a) => a.type === "prestasi").length,
      kesibukanCount: activities.filter((a) => a.type === "kesibukan").length,
      totalActivities: activities.length,
      predicate: getPredicate(u.points),
    };
  });
}

export function buildDivisionChartData(state: GenbiState): DivisionChartItem[] {
  return state.divisions
    .map((div) => {
      const divUsers = state.users.filter((u) => u.divisionId === div.id);
      const avg =
        divUsers.length > 0
          ? Math.round(
              divUsers.reduce((acc, u) => acc + u.points, 0) / divUsers.length
            )
          : 0;
      return {
        id: div.id,
        name: div.name,
        code: div.code,
        count: divUsers.length,
        avgPoints: avg,
      };
    })
    .sort((a, b) => b.avgPoints - a.avgPoints);
}

export function buildDivisionPerformance(
  divisions: GenbiState["divisions"],
  memberStats: MemberStatItem[]
): DivisionPerformanceItem[] {
  return divisions
    .map((div) => {
      const members = memberStats.filter((m) => m.user.divisionId === div.id);
      const avgPoints =
        members.length > 0
          ? Math.round(
              members.reduce((acc, m) => acc + m.user.points, 0) /
                members.length
            )
          : 0;
      const topMember = [...members].sort(
        (a, b) => b.user.points - a.user.points
      )[0];

      return {
        division: div,
        memberCount: members.length,
        avgPoints,
        totalHadir: members.reduce((acc, m) => acc + m.hadirCount, 0),
        totalTasks: members.reduce((acc, m) => acc + m.taskCount, 0),
        totalActivities: members.reduce((acc, m) => acc + m.totalActivities, 0),
        highCount: members.filter((m) => m.user.points >= 85).length,
        lowCount: members.filter((m) => m.user.points < 70).length,
        topMember,
      };
    })
    .sort((a, b) => b.avgPoints - a.avgPoints);
}

export function buildStatusBreakdown(users: GenbiState["users"]): StatusBreakdown {
  const total = Math.max(1, users.length);
  const high = users.filter((u) => u.points >= 85).length;
  const mid = users.filter((u) => u.points >= 70 && u.points < 85).length;
  const low = users.filter((u) => u.points < 70).length;

  return {
    total: users.length,
    items: [
      {
        key: "high",
        label: "Sangat Aktif (≥ 85)",
        count: high,
        pct: Math.round((high / total) * 100),
        color: "#00338D",
        dotCls: "bg-[#00338D]",
      },
      {
        key: "mid",
        label: "Aktif (70–84)",
        count: mid,
        pct: Math.round((mid / total) * 100),
        color: "#10B981",
        dotCls: "bg-emerald-500",
      },
      {
        key: "low",
        label: "Perlu Perhatian (< 70)",
        count: low,
        pct: Math.round((low / total) * 100),
        color: "#E31E24",
        dotCls: "bg-[#E31E24]",
      },
    ],
  };
}
