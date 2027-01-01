"use client";

import { useState } from "react";
import { useGenbi } from "@/context/GenbiContext";
import { canViewEvent } from "@/lib/utils";
import { AttendanceModal } from "../components/AttendanceModal";
import { CreateEventModal } from "../components/CreateEventModal";
import { EventCard } from "../components/EventCard";
import { EventCategoryTabs } from "../components/EventCategoryTabs";
import type { EventFilterCategory } from "../types/events.types";

export function EventsView() {
  const {
    state,
    currentUser,
    createEvent,
    toggleEventAttendance,
    submitAttendance,
  } = useGenbi();

  const isManager =
    currentUser.role === "super_user" || currentUser.role === "admin";

  const [categoryFilter, setCategoryFilter] =
    useState<EventFilterCategory>("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [activeEventId, setActiveEventId] = useState<string | null>(null);

  const visibleEvents = state.events.filter((ev) =>
    canViewEvent(ev, currentUser)
  );
  const filteredEvents = visibleEvents
    .filter((ev) =>
      categoryFilter === "all" ? true : ev.category === categoryFilter
    )
    .sort((a, b) => Number(b.attendanceOpen) - Number(a.attendanceOpen));

  const activeEvent =
    state.events.find((e) => e.id === activeEventId) ?? null;

  return (
    <div className="space-y-5">
      <EventCategoryTabs
        activeFilter={categoryFilter}
        isManager={isManager}
        onFilterChange={setCategoryFilter}
        onCreateClick={() => setShowCreateForm((v) => !v)}
      />

      <CreateEventModal
        open={isManager && showCreateForm}
        defaultCategory={currentUser.role === "admin" ? "bidang" : "genbi"}
        defaultDivisionId={currentUser.divisionId}
        divisions={state.divisions}
        onClose={() => setShowCreateForm(false)}
        onCreate={createEvent}
      />

      <AttendanceModal
        event={activeEvent}
        fallbackInitials={currentUser.avatarInitials}
        onClose={() => setActiveEventId(null)}
        onSubmit={submitAttendance}
      />

      {filteredEvents.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-12 text-center text-xs text-slate-500">
          Tidak ada event pada filter ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredEvents.map((ev) => {
            const div = state.divisions.find((d) => d.id === ev.divisionId);
            const myAtt = state.attendances.find(
              (a) => a.eventId === ev.id && a.userId === currentUser.id
            );
            return (
              <EventCard
                key={ev.id}
                event={ev}
                divisionName={div?.name}
                myAttendance={myAtt}
                isManager={isManager}
                onToggleAttendance={toggleEventAttendance}
                onOpenAttendanceForm={setActiveEventId}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
