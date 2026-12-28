"use client";

import React, { useState } from "react";
import { Award, Briefcase, FileUp, Plus, Printer, Trophy } from "lucide-react";
import { useGenbi } from "@/context/GenbiContext";
import { ResponsiveModal } from "@/components/ui/skiper";
import { canViewUser, cn, getPredicate } from "@/lib/utils";

export function RaporModule() {
  const { state, currentUser, addActivityRecord } = useGenbi();
  const [selectedUserId, setSelectedUserId] = useState(currentUser.id);

  const isManager =
    currentUser.role === "super_user" || currentUser.role === "admin";
  const visibleUsers = state.users.filter((u) => canViewUser(u, currentUser));
  const targetUser =
    visibleUsers.find((u) => u.id === selectedUserId) ?? currentUser;
  const division = state.divisions.find((d) => d.id === targetUser.divisionId);
  const predicate = getPredicate(targetUser.points);

  // Activity form
  const [showAdd, setShowAdd] = useState(false);
  const [actType, setActType] = useState<"kesibukan" | "prestasi">("prestasi");
  const [actTitle, setActTitle] = useState("");
  const [actCat, setActCat] = useState("Nasional");
  const [actOrganizer, setActOrganizer] = useState("");
  const [actYear, setActYear] = useState("2026");
  const [actFile, setActFile] = useState("");
  const [actPhotoUrl, setActPhotoUrl] = useState("");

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

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setActFile("");
      setActPhotoUrl("");
      return;
    }
    setActFile(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setActPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actTitle.trim()) return;
    addActivityRecord({
      type: actType,
      title: actTitle.trim(),
      categoryOrLevel: actCat,
      organizer: actOrganizer.trim() || undefined,
      periodOrYear: actYear,
      fileName: actFile || undefined,
      proofImageUrl: actPhotoUrl || undefined,
    });
    setActTitle("");
    setActOrganizer("");
    setActFile("");
    setActPhotoUrl("");
    setShowAdd(false);
  };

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

      {/* Printable Report Card */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-blue-700">
              RAPOR EVALUASI ANGGOTA &middot; GENBI UNSIL
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
              {targetUser.fullName}
            </h2>
            <p className="text-xs text-slate-600">
              NIM {targetUser.nim} &middot; {targetUser.prodi} &middot;{" "}
              {division?.name}
            </p>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-blue-50/70 px-5 py-3 text-right">
            <p className="font-mono text-[10px] font-semibold uppercase text-blue-800">
              Total Poin Keaktifan
            </p>
            <p className="text-3xl font-extrabold text-blue-700">
              {targetUser.points} pts
            </p>
            <p className="text-[11px] font-bold text-emerald-700">
              {predicate.label}
            </p>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs text-slate-500">Event Hadir</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {userAttendances.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs text-slate-500">Tugas Selesai</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {userTasks.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs text-slate-500">Proyek Konten</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {userContents.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs text-slate-500">Kesibukan &amp; Prestasi</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {userActivities.length}
            </p>
          </div>
        </div>

        {/* Kesibukan & Prestasi List */}
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Rekam Jejak Kesibukan &amp; Prestasi
            </h3>
            {targetUser.id === currentUser.id && (
              <button
                type="button"
                onClick={() => setShowAdd((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 no-print cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Data
              </button>
            )}
          </div>

          <div className="mt-3 space-y-2">
            {userActivities.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-500">
                Belum ada data kesibukan atau prestasi tercatat.
              </p>
            ) : (
              userActivities.map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-xl",
                        act.type === "prestasi"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-blue-100 text-blue-700"
                      )}
                    >
                      {act.type === "prestasi" ? (
                        <Trophy className="h-4 w-4" />
                      ) : (
                        <Briefcase className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {act.title}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {act.categoryOrLevel}
                        {act.organizer ? ` · ${act.organizer}` : ""} &middot;{" "}
                        {act.periodOrYear}
                        {act.fileName ? ` · Foto: ${act.fileName}` : ""}
                      </p>
                      {act.proofImageUrl && (
                        <img
                          src={act.proofImageUrl}
                          alt={`Bukti ${act.title}`}
                          className="mt-2 h-16 w-24 rounded-lg border border-slate-200 object-cover"
                        />
                      )}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                    <Award className="h-3 w-3" />
                    Tercatat
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <ResponsiveModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Tambah Rekam Jejak"
        subtitle="Catat prestasi atau kesibukan terbaru Anda di luar/dalam kampus."
      >
        <form onSubmit={handleAddActivity} className="space-y-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-700">
              Kategori
            </label>
            <select
              value={actType}
              onChange={(e) => {
                const next = e.target.value as "kesibukan" | "prestasi";
                setActType(next);
                setActCat(
                  next === "prestasi"
                    ? "Nasional"
                    : "Organisasi / Kepanitiaan"
                );
              }}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
            >
              <option value="prestasi">Prestasi Anggota</option>
              <option value="kesibukan">Data Kesibukan (Magang/Panitia)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              {actType === "prestasi"
                ? "Nama Prestasi"
                : "Nama Kesibukan / Kegiatan"}
            </label>
            <input
              required
              value={actTitle}
              onChange={(e) => setActTitle(e.target.value)}
              placeholder={
                actType === "prestasi"
                  ? "Contoh: Juara 1 Lomba Esai Nasional"
                  : "Contoh: Magang Kampus Merdeka / Panitia PKKMB"
              }
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">
                {actType === "prestasi" ? "Tingkat" : "Jenis Kesibukan"}
              </label>
              <select
                value={actCat}
                onChange={(e) => setActCat(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
              >
                {actType === "prestasi" ? (
                  <>
                    <option value="Kampus / Universitas">
                      Kampus / Universitas
                    </option>
                    <option value="Regional / Wilayah">
                      Regional / Wilayah
                    </option>
                    <option value="Nasional">Nasional</option>
                    <option value="Internasional">Internasional</option>
                  </>
                ) : (
                  <>
                    <option value="Organisasi / Kepanitiaan">
                      Organisasi / Kepanitiaan
                    </option>
                    <option value="Magang / Kerja">Magang / Kerja</option>
                    <option value="Volunteer / Pengabdian">
                      Volunteer / Pengabdian
                    </option>
                    <option value="Lainnya">Lainnya</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Tahun / Periode
              </label>
              <input
                value={actYear}
                onChange={(e) => setActYear(e.target.value)}
                placeholder="2026"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Tempat / Penyelenggara
            </label>
            <input
              required
              value={actOrganizer}
              onChange={(e) => setActOrganizer(e.target.value)}
              placeholder="Contoh: Bank Indonesia / Kemdikbud / Universitas Siliwangi"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Bukti Foto
            </label>
            <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-[#FAFAF8] px-3.5 py-2.5 text-xs text-slate-600 hover:border-[#00338D]">
              <FileUp className="h-4 w-4 shrink-0 text-[#00338D]" />
              <span className="truncate">
                {actFile || "Upload bukti foto (JPG, PNG, WEBP)"}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoChange}
              />
            </label>
            {actPhotoUrl && (
              <img
                src={actPhotoUrl}
                alt="Preview bukti foto"
                className="mt-2 h-24 w-36 rounded-xl border border-slate-200 object-cover"
              />
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#00338D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#00266B] cursor-pointer"
            >
              Simpan Data
            </button>
          </div>
        </form>
      </ResponsiveModal>
    </div>
  );
}
