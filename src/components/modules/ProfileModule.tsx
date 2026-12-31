"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  Home,
  KeyRound,
  LogOut,
  Save,
  User,
  Users,
} from "lucide-react";
import { useGenbi } from "@/context/GenbiContext";
import { ResponsiveModal } from "@/components/ui/skiper";
import { canMonitorMembers, getPredicate } from "@/lib/utils";
import { MainTab } from "@/components/modules/DashboardModule";
import { Role } from "@/types/genbi";

export function ProfileModule({
  onNavigate,
}: {
  onNavigate?: (tab: MainTab) => void;
}) {
  const router = useRouter();
  const {
    state,
    currentUser,
    switchRoleDemo,
    logout,
    updateCurrentProfile,
    updateCurrentPassword,
  } = useGenbi();

  const [openEditModal, setOpenEditModal] = useState(false);
  const [openPassModal, setOpenPassModal] = useState(false);

  const [fullName, setFullName] = useState(currentUser.fullName);
  const [email, setEmail] = useState(currentUser.email);
  const [prodi, setProdi] = useState(currentUser.prodi);
  const [notice, setNotice] = useState("");

  // Password form
  const [currentPass, setCurrentPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [passError, setPassError] = useState("");

  useEffect(() => {
    setFullName(currentUser.fullName);
    setEmail(currentUser.email);
    setProdi(currentUser.prodi);
  }, [
    currentUser.id,
    currentUser.fullName,
    currentUser.email,
    currentUser.prodi,
  ]);

  const division = state.divisions.find((d) => d.id === currentUser.divisionId);
  const predicate = getPredicate(currentUser.points);

  const roleLabel =
    currentUser.role === "super_user"
      ? "Super User"
      : currentUser.role === "admin"
      ? "Admin / Kepala Bidang"
      : "Anggota";

  const handleSubmitProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    updateCurrentProfile({ fullName, email, prodi });
    setOpenEditModal(false);
    setNotice("Profil berhasil diperbarui.");
    setTimeout(() => setNotice(""), 3000);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPassError("");
    if (newPass !== confirmPass) {
      setPassError("Konfirmasi password baru tidak cocok.");
      return;
    }
    const res = updateCurrentPassword(currentPass, newPass);
    if (!res.ok) {
      setPassError(res.error ?? "Gagal mengganti password.");
      return;
    }
    setCurrentPass("");
    setNewPass("");
    setConfirmPass("");
    setOpenPassModal(false);
    setNotice("Password berhasil diperbarui.");
    setTimeout(() => setNotice(""), 3000);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4 sm:space-y-5">
      {/* Minimalist Profile Header Card */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#00338D] text-xl font-extrabold text-white shadow-sm">
            {currentUser.avatarInitials}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-extrabold text-slate-900 sm:text-xl">
              {currentUser.fullName}
            </h1>
            <p className="truncate text-xs text-slate-500">
              NPM {currentUser.nim} &middot; {currentUser.prodi}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-[#00338D]">
                {division?.name ?? "Umum"}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-700">
                {roleLabel}
              </span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700">
                {currentUser.points} pts &middot; {predicate.label}
              </span>
            </div>
          </div>
        </div>
      </section>

      {notice && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Action Buttons List (Pengaturan Akun) */}
      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xs divide-y divide-slate-100">
        <button
          type="button"
          onClick={() => {
            setFullName(currentUser.fullName);
            setEmail(currentUser.email);
            setProdi(currentUser.prodi);
            setOpenEditModal(true);
          }}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-[#FAFAF8] cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-50 text-[#00338D]">
              <User className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-900 sm:text-sm">
                Edit Profil
              </p>
              <p className="text-[11px] text-slate-500">
                Ubah nama lengkap, email Unsil, dan program studi
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={() => {
            setPassError("");
            setCurrentPass("");
            setNewPass("");
            setConfirmPass("");
            setOpenPassModal(true);
          }}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-[#FAFAF8] cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-50 text-[#00338D]">
              <KeyRound className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-900 sm:text-sm">
                Ganti Password / PIN
              </p>
              <p className="text-[11px] text-slate-500">
                Perbarui password untuk login akun Anda
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400" />
        </button>

        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate("rapor")}
            className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-[#FAFAF8] cursor-pointer md:hidden"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <Award className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Rapor &amp; Prestasi
                </p>
                <p className="text-[11px] text-slate-500">
                  Lihat evaluasi keaktifan &amp; rekam jejak prestasi
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </button>
        )}

        {onNavigate && canMonitorMembers(currentUser) && (
          <button
            type="button"
            onClick={() => onNavigate("monitoring")}
            className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-[#FAFAF8] cursor-pointer md:hidden"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <Users className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Monitoring Anggota
                </p>
                <p className="text-[11px] text-slate-500">
                  Pantau keaktifan &amp; performa tiap divisi
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </button>
        )}
      </section>

      {/* Mobile Account Controls */}
      <section className="space-y-2.5 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-2xs md:hidden">
        <select
          aria-label="Pilih Role Demo"
          value={currentUser.role}
          onChange={(e) => switchRoleDemo(e.target.value as Role)}
          className="w-full rounded-2xl border border-[#00338D]/20 bg-blue-50 px-3.5 py-2.5 text-xs font-bold text-[#00338D] focus:outline-none"
        >
          <option value="anggota">Role Demo: Anggota</option>
          <option value="admin">Role Demo: Admin / Kabid</option>
          <option value="super_user">Role Demo: Super User</option>
        </select>

        <div className="grid grid-cols-2 gap-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-[#FAFAF8] py-2.5 text-xs font-semibold text-slate-700"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Beranda</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push("/login");
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-rose-200 bg-rose-50 py-2.5 text-xs font-semibold text-rose-700 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </section>

      {/* Modal 1: Edit Profil */}
      <ResponsiveModal
        open={openEditModal}
        onClose={() => setOpenEditModal(false)}
        title="Edit Informasi Profil"
        subtitle={`NPM ${currentUser.nim} • ${division?.name ?? "Umum"}`}
      >
        <form onSubmit={handleSubmitProfile} className="space-y-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-700">
              Nama Lengkap
            </label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Masukkan nama lengkap"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Email Unsil
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@unsil.ac.id"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Program Studi
            </label>
            <input
              required
              value={prodi}
              onChange={(e) => setProdi(e.target.value)}
              placeholder="Contoh: Sistem Informasi"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOpenEditModal(false)}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#00338D] px-5 py-2 text-xs font-bold text-white hover:bg-[#00266B] cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Simpan Profil</span>
            </button>
          </div>
        </form>
      </ResponsiveModal>

      {/* Modal 2: Ganti Password */}
      <ResponsiveModal
        open={openPassModal}
        onClose={() => setOpenPassModal(false)}
        title="Ganti Password / PIN"
        subtitle="Gunakan minimal 6 karakter untuk keamanan akun Anda."
      >
        <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#00338D] cursor-pointer"
            >
              {showPass ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>Sembunyikan</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  <span>Tampilkan</span>
                </>
              )}
            </button>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Password Saat Ini
            </label>
            <input
              type={showPass ? "text" : "password"}
              required={Boolean(currentUser.password)}
              value={currentPass}
              onChange={(e) => setCurrentPass(e.target.value)}
              placeholder={
                currentUser.password
                  ? "Masukkan password lama"
                  : "Opsional (mode demo)"
              }
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Password Baru
            </label>
            <input
              type={showPass ? "text" : "password"}
              required
              minLength={6}
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Konfirmasi Password Baru
            </label>
            <input
              type={showPass ? "text" : "password"}
              required
              minLength={6}
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              placeholder="Ulangi password baru"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          {passError && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
              {passError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOpenPassModal(false)}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#00338D] px-5 py-2 text-xs font-bold text-white hover:bg-[#00266B] cursor-pointer"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>Perbarui Password</span>
            </button>
          </div>
        </form>
      </ResponsiveModal>
    </div>
  );
}
