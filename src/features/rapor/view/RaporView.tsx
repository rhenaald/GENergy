"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import { useGenbi } from "@/context/GenbiContext";
import { canViewUser, getPredicate } from "@/lib/utils";
import { AddActivityModal } from "../components/AddActivityModal";
import { RaporSummaryCard } from "../components/RaporSummaryCard";

export function RaporView() {
  const { state, currentUser, addActivityRecord } = useGenbi();
  const [selectedUserId, setSelectedUserId] = useState(currentUser.id);
  const [showAdd, setShowAdd] = useState(false);

  const isManager =
    currentUser.role === "super_user" || currentUser.role === "admin";
  const visibleUsers = state.users.filter((u) => canViewUser(u, currentUser));
  const targetUser =
    visibleUsers.find((u) => u.id === selectedUserId) ?? currentUser;
  const division = state.divisions.find((d) => d.id === targetUser.divisionId);
  const predicate = getPredicate(targetUser.points);

  const userAttendances = state.attendances.filter(
    (a) => a.userId === targetUser.id && a.verificationStatus === "approved"
  );
  const userTasks = state.taskSubmissions.filter(
    (s) => s.userId === targetUser.id
  );
  const userContents = state.contentProjects.filter((cp) =>
    cp.memberIds.includes(targetUser.id)
  );
  const userActivities = state.activities.filter(
    (act) => act.userId === targetUser.id
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Rapor Evaluasi, Kesibukan &amp; Prestasi
          </h1>
          <p className="text-sm text-slate-500">
            Rekapitulasi keaktifan anggota GenBI Unsil dan cetak rapor evaluasi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isManager && (
            <select
              value={targetUser.id}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700"
            >
              {visibleUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.fullName}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full bg-blue-700 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-800 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Cetak / Simpan PDF</span>
          </button>
        </div>
      </div>

      <RaporSummaryCard
        targetUser={targetUser}
        division={division}
        predicateLabel={predicate.label}
        attendanceCount={userAttendances.length}
        taskCount={userTasks.length}
        contentCount={userContents.length}
        activities={userActivities}
        canAddActivity={targetUser.id === currentUser.id}
        onAddClick={() => setShowAdd((v) => !v)}
      />

      <AddActivityModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        onAdd={addActivityRecord}
      />
    </div>
  );
}
