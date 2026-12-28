"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  FileUp,
  Lock,
  MapPin,
  Plus,
  Unlock,
} from "lucide-react";
import { useGenbi } from "@/context/GenbiContext";
import { ResponsiveModal } from "@/components/ui/skiper";
import { canViewEvent, cn, formatDateTimeID } from "@/lib/utils";
import { EventCategory } from "@/types/genbi";

type FilterCategory = "all" | EventCategory;

export function EventsModule() {
  const {
    state,
    currentUser,
    createEvent,
    toggleEventAttendance,
    submitAttendance,
  } = useGenbi();

  const isManager =
    currentUser.role === "super_user" || currentUser.role === "admin";

  const [categoryFilter, setCategoryFilter] = useState<FilterCategory>("all");
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Create Event Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<EventCategory>(
    currentUser.role === "admin" ? "bidang" : "genbi"
  );
  const [divisionId, setDivisionId] = useState(currentUser.divisionId);
  const [eventDate, setEventDate] = useState("2026-12-29T09:00");
  const [location, setLocation] = useState("");
  const [pointsReward, setPointsReward] = useState(12);

  // Attendance Form State
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const [attStatus, setAttStatus] = useState<"hadir" | "izin" | "sakit">(
    "hadir"
  );
  const [attNotes, setAttNotes] = useState("");
  const [attFileName, setAttFileName] = useState("");

  const visibleEvents = state.events.filter((ev) =>
    canViewEvent(ev, currentUser)
  );

  const filteredEvents = visibleEvents
    .filter((ev) =>
      categoryFilter === "all" ? true : ev.category === categoryFilter
    )
    .sort((a, b) => Number(b.attendanceOpen) - Number(a.attendanceOpen));

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim()) return;
    createEvent({
      title,
      description,
      category,
      divisionId: category === "bidang" ? divisionId : undefined,
      eventDate: new Date(eventDate).toISOString(),
      location,
      pointsReward: Number(pointsReward) || 10,
    });
    setTitle("");
    setDescription("");
    setLocation("");
    setShowCreateForm(false);
  };

  const activeEvent =
    state.events.find((e) => e.id === activeEventId) ?? null;

  const handleSubmitAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEventId) return;
    submitAttendance({
      eventId: activeEventId,
      status: attStatus,
      notes: attNotes || "Hadir mengikuti kegiatan.",
      proofFileName:
        attFileName ||
        `bukti_${currentUser.avatarInitials.toLowerCase()}.jpg`,
    });
    setActiveEventId(null);
    setAttNotes("");
    setAttFileName("");
  };

  return (
    <div className="space-y-5">
      {/* Minimalist Underline Tabs + Manager Action */}
      <div className="flex flex-col gap-3 border-b border-slate-200/90 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-4 sm:flex sm:items-center sm:gap-7">
          {(
            [
              { id: "all", label: "Semua" },
              { id: "bi", label: "BI" },
              { id: "genbi", label: "GenBI" },
              { id: "bidang", label: "Bidang" },
            ] as const
          ).map((tab) => {
            const active = categoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={cn(
                  "relative py-2.5 text-center text-xs font-semibold transition-colors cursor-pointer sm:px-1",
                  active
                    ? tab.id === "bi"
                      ? "text-[#E31E24]"
                      : "text-[#00338D]"
                    : "text-slate-500 hover:text-slate-900"
                )}
              >
                <span>{tab.label}</span>
                {active && (
                  <motion.span
                    layoutId="event-category-underline"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className={cn(
                      "absolute inset-x-0 -bottom-px h-0.5 rounded-full",
                      tab.id === "bi" ? "bg-[#E31E24]" : "bg-[#00338D]"
                    )}
                  />
                )}
              </button>
            );
          })}
        </div>

        {isManager && (
          <div className="pb-2 sm:pb-1.5">
            <button
              type="button"
              onClick={() => setShowCreateForm((v) => !v)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#00338D] px-4 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#E31E24] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Buat Event</span>
            </button>
          </div>
        )}
      </div>

      {/* Create Event Modal (Desktop) / Bottom Sheet (Mobile) */}
      <ResponsiveModal
        open={isManager && showCreateForm}
        onClose={() => setShowCreateForm(false)}
        title="Buat Event Baru"
        subtitle="Pilih kategori Bidang, GenBI, atau Bank Indonesia."
      >
        <form onSubmit={handleCreateEvent} className="space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700">
                Judul Event
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Seminar Nasional Ekonomi Syariah"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Kategori Event
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
              >
                <option value="bidang">Bidang</option>
                <option value="genbi">GenBI (Umum Komisariat)</option>
                <option value="bi">BI (Bank Indonesia)</option>
              </select>
            </div>

            {category === "bidang" && (
              <div>
                <label className="text-xs font-semibold text-slate-700">
                  Pilih Bidang
                </label>
                <select
                  value={divisionId}
                  onChange={(e) => setDivisionId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
                >
                  {state.divisions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Tanggal &amp; Waktu
              </label>
              <input
                type="datetime-local"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Lokasi / Platform
              </label>
              <input
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Gedung Mandala Unsil / Zoom"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Poin Kehadiran
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={pointsReward}
                onChange={(e) => setPointsReward(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700">
                Deskripsi Singkat
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Informasi agenda, dresscode, atau ketentuan absensi..."
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#00338D] px-5 py-2 text-xs font-bold text-white hover:bg-[#E31E24] cursor-pointer"
            >
              Publikasikan Event
            </button>
          </div>
        </form>
      </ResponsiveModal>

      {/* Attendance Modal (Desktop) / Bottom Sheet (Mobile) */}
      <ResponsiveModal
        open={Boolean(activeEvent)}
        onClose={() => setActiveEventId(null)}
        title="Form Kehadiran Event"
        subtitle={activeEvent?.title}
      >
        <form onSubmit={handleSubmitAttendance} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700">
              Status Kehadiran
            </label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(["hadir", "izin", "sakit"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setAttStatus(st)}
                  className={cn(
                    "rounded-xl border py-2 text-xs font-bold capitalize transition-colors cursor-pointer",
                    attStatus === st
                      ? "border-[#00338D] bg-[#00338D] text-white"
                      : "border-slate-200 bg-[#FAFAF8] text-slate-600 hover:bg-slate-100"
                  )}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Catatan Kehadiran
            </label>
            <textarea
              rows={2}
              value={attNotes}
              onChange={(e) => setAttNotes(e.target.value)}
              placeholder="Catatan kehadiran atau alasan izin..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-xs text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Bukti Kehadiran
            </label>
            <label className="mt-1 flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-slate-300 bg-[#FAFAF8] px-3.5 py-2.5 text-xs text-slate-600 hover:border-[#00338D]">
              <span className="flex items-center gap-2 truncate">
                <FileUp className="h-4 w-4 shrink-0 text-[#00338D]" />
                <span className="truncate">
                  {attFileName || "Upload bukti foto / surat izin"}
                </span>
              </span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => setAttFileName(e.target.files?.[0]?.name ?? "")}
              />
            </label>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => setActiveEventId(null)}
              className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 rounded-full bg-[#00338D] py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#E31E24] cursor-pointer"
            >
              Kirim Absensi
            </button>
          </div>
        </form>
      </ResponsiveModal>

      {/* Event Cards Grid */}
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
              <div
                key={ev.id}
                className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-shadow hover:shadow-sm"
              >
                <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                      ev.category === "bi" && "bg-rose-50 text-[#E31E24]",
                      ev.category === "genbi" && "bg-blue-50 text-[#00338D]",
                      ev.category === "bidang" &&
                        "bg-indigo-50 text-indigo-700"
                    )}
                  >
                    {ev.category === "bi"
                      ? "Bank Indonesia"
                      : ev.category === "genbi"
                      ? "GenBI"
                      : div?.name ?? "Bidang"}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[11px] font-bold text-[#00338D]">
                      +{ev.pointsReward} pts
                    </span>

                    {isManager && (
                      <button
                        type="button"
                        onClick={() => toggleEventAttendance(ev.id)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold cursor-pointer",
                          ev.attendanceOpen
                            ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border border-slate-200 bg-slate-100 text-slate-600"
                        )}
                      >
                        {ev.attendanceOpen ? (
                          <>
                            <Unlock className="h-3 w-3" /> Dibuka
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3" /> Ditutup
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                  <h3 className="mt-3 text-base font-bold leading-snug text-slate-900">
                    {ev.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {ev.description}
                  </p>

                  <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-[#00338D]" />
                      <span>{formatDateTimeID(ev.eventDate)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-[#E31E24]" />
                      <span>{ev.location}</span>
                    </div>
                  </div>
                </div>

                {/* Attendance Action / Status */}
                <div className="mt-5 border-t border-slate-100 pt-4">
                  {myAtt ? (
                    <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-[#FAFAF8] px-3.5 py-2.5">
                      <div>
                        <p className="text-xs font-semibold text-slate-800">
                          Status:{" "}
                          <span className="uppercase">{myAtt.status}</span>
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Bukti: {myAtt.proofFileName}
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                        Tercatat
                      </span>
                    </div>
                  ) : ev.attendanceOpen ? (
                    <button
                      type="button"
                      onClick={() => setActiveEventId(ev.id)}
                      className="w-full rounded-full bg-[#00338D] py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#E31E24] cursor-pointer"
                    >
                      Isi Form Kehadiran
                    </button>
                  ) : (
                    <div className="flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-[#FAFAF8] py-2 text-xs font-medium text-slate-500">
                      <Clock className="h-3.5 w-3.5" />
                      <span>Absensi sedang ditutup</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
