# Spesifikasi Teknis — Rewrite Seluruh Form ke React Hook Form + Zod + TanStack Query + Sonner Toast

> **File Output:** `docs/specs/PHASE_FORMS_RHF_TANSTACK_SPEC.md`
> **Rujukan:** [PRD.md](file:///D:/Developer/GENergy/docs/PRD.md) (`v1.1.0`) · [STRUCTURE_GUIDELINE.md](file:///D:/Developer/GENergy/docs/STRUCTURE_GUIDELINE.md) (`v1.0.0`) · [PHASE_1_AUTH_SPEC.md](file:///D:/Developer/GENergy/docs/specs/PHASE_1_AUTH_SPEC.md)
> **Keputusan Arsitektur:** **Opsi B** — `react-hook-form` + `@hookform/resolvers` (`zod@^4.6.7`) + `@tanstack/react-query` (`v5`) + `sonner` Toast (mengikuti palet shadcn/ui di `src/app/globals.css`).

---

# 1. Konteks & Visi Produk

## Tentang Aplikasi & Masalah yang Diselesaikan
Pada kondisi codebase saat ini, seluruh **`16` tag `<form>`** dan **`2` modal berbasis input (*form-like*)** — dengan total **`105` panggilan `useState()`** di seluruh `src/` — masih mengelola state input, validasi, loading, error, dan reset secara manual. Pendekatan manual ini menimbulkan:
- Boilerplate berulang (`6–15` `useState` per file form/view).
- Validasi sisi klien yang minim (contoh: `CreateEventModal` hanya `if (!title.trim() || !location.trim()) return;` tanpa pesan error per-field dan tanpa cek range poin).
- Reset state tidak konsisten (contoh: `CreateEventModal` lupa mereset `pointsReward`, `eventDate`, `category`, dan `divisionId`).
- Risiko *double submit* dan tidak adanya umpan balik status async yang seragam (*loading → success / error* toast).

## Tujuan & Sasaran
- **Standarisasi `100%` form (`18` alur)** memakai **React Hook Form + Zod** (1 skema sebagai sumber kebenaran validasi).
- **Standarisasi `100%` mutasi async** memakai **TanStack Query (`useMutation`)** dengan pola **Sonner Toast** berbasis `toastId` (`onMutate` loading → `onSuccess`/`onError` update ID yang sama, sehingga **0** toast ganda / spinner macet).
- **Penurunan drastis `useState` form** (dari `~70+` hook state field/loading/error menjadi `0` untuk field input).
- **Zero regression:** Wave 1 (form yang sudah terhubung ke Better Auth / Prisma Neon) tetap langsung menulis ke database; Wave 2–3 (form yang masih memakai `GenbiContext` / `localStorage`) dibungkus `mutationFn` adapter agar siap dipindahkan ke Server Action / API di Fase 2–4 cukup dengan mengganti isi 1 fungsi mutasi.

## Target Pengguna (User Personas)
- **Tamu / Belum Login:** Menggunakan form `/login`.
- **Semua User Terautentikasi (`ANGGOTA`, `ADMIN`, `SUPER_USER`):** Menggunakan form `ChangePassword`, `Attendance`, `SubmitTask`, `Brief`, `FinalSubmit`, dan `AddActivity`.
- **Admin / Pengurus Bidang (`ADMIN`):** Menggunakan form `CreateEvent`, `CreateTask`, `GradeSubmission`.
- **Admin Biro Medinkom (`ADMIN div-medinkom`):** Menggunakan form `CreateTeam`, `BatchGenerator`, `ThemeDeadline`, `ReviewBrief`.
- **BPH Inti (`SUPER_USER`):** Memiliki akses seluruh form manajemen akun/role (`CreateUser`, `ImportUsersCsv`, `ManageRoles`, `ResetPassword`, toggle aktif/nonaktif) dan seluruh form modul.

## Inventaris Lengkap & Alur Bisnis Seluruh Form Existing (`18` Alur)

> **Tahap 0 Wajib Sebelum Menulis Kode:** Pahami alur bisnis, sumber backend aktual, field, dan aturan validasi setiap form.

| # | Form / Modal | File Aktual | Backend Saat Ini | Alur Bisnis & Aturan Kunci |
|---|---|---|---|---|
| 1 | **Login** | `src/features/auth/components/LoginForm.tsx` + `view/LoginView.tsx` | **Nyata** (`authClient.signIn.username`) | Input NPM + Password → validasi Zod → kirim ke Better Auth → tangani `401` (pesan generik), `429` (rate limit), `5xx` → sukses: `router.replace("/portal")` + `router.refresh()`. ID Card tetap placeholder sebelum login. |
| 2 | **Ubah Password (Settings)** | `src/features/auth/components/ChangePasswordForm.tsx` | **Nyata** (`changePasswordAction`) | User memasukkan password lama, baru (`min 8`), & konfirmasi (wajib sama & beda dari lama). Sesi lain otomatis keluar; bila `mustChangePassword=true`, banner tampil hingga sukses. |
| 3 | **Tambah Akun** | `src/features/users/components/CreateUserModal.tsx` | **Nyata** (`createUserAction`) | Super User mengisi NPM, Divisi (`Select`), Nama, Email, Prodi, Password sementara (`min 8`). Akun otomatis mendapat `ANGGOTA` + `mustChangePassword=true`. |
| 4 | **Import Anggota CSV** | `src/features/users/components/ImportUsersCsvModal.tsx` | **Nyata** (`importUsersCsvAction`) | Paste baris CSV (`npm,nama,email,kode_divisi,prodi`) + password default (`min 8`). Parse client (1–200 baris), skip NPM duplikat, tampilkan ringkasan `createdCount`/`skippedCount`/`errors[]`. |
| 5 | **Kelola Multi-Role** | `src/features/users/components/ManageRolesModal.tsx` | **Nyata** (`grantUserRoleAction`, `revokeUserRoleAction`) | 2 aksi dalam 1 modal: (a) Form **Grant** role (`ANGGOTA`/`ADMIN`/`SUPER_USER`; divisi wajib kecuali `SUPER_USER`), (b) Tombol **Revoke** (*soft-revoke* `revokedAt`, larang cabut `SUPER_USER` terakhir, hapus sesi bila role admin dicabut). |
| 6 | **Reset Password User** | `src/features/users/components/ResetPasswordModal.tsx` | **Nyata** (`resetUserPasswordAction`) | Super User set password sementara baru (`min 8`) → cabut sesi lama → wajib ganti saat login berikutnya. |
| 7 | **Buat Event** | `src/features/events/components/CreateEventModal.tsx` | **Lokal** (`GenbiContext`) | Admin/Super User isi Judul, Kategori (`bidang`/`genbi`/`bi`), Divisi (muncul & wajib jika `bidang`), Tanggal & Waktu, Lokasi, Poin (`1–50`), Deskripsi opsional. |
| 8 | **Isi Kehadiran Event** | `src/features/events/components/AttendanceModal.tsx` | **Lokal** (`GenbiContext`) | Anggota pilih Status (`hadir`/`izin`/`sakit`), Catatan (opsional/disarankan wajib jika izin/sakit), Bukti file (upload). *(Catatan: saat ini nama file dummy, nanti terhubung R2 presigned upload).* |
| 9 | **Buat Tugas** | `src/features/tasks/components/CreateTaskModal.tsx` | **Lokal** (`GenbiContext`) | Manager isi Judul, Target Bidang (opsional = semua), Deadline, Maks Poin (`1–50`), Format (`link`/`file`/`text`), Instruksi. |
| 10 | **Kumpulkan Tugas** | `src/features/tasks/components/SubmitTaskModal.tsx` | **Lokal** (`GenbiContext`) | Anggota kirim Link/Jawaban **atau** lampiran file (minimal salah satu harus terisi; jika tipe `link`, validasi URL `http/https`). |
| 11 | **Nilai Tugas** | `src/features/tasks/components/GradeSubmissionModal.tsx` | **Lokal** (`GenbiContext`) | Manager beri Skor (`0 <= score <= task.maxPoints`) dan Feedback untuk submission anggota. |
| 12 | **Bentuk Team Konten** | `src/features/content/components/CreateTeamModal.tsx` | **Lokal** (`GenbiContext`) | Admin Medinkom/Super User isi Nama Tim, Poin (`5–50`), Tema & Deskripsi (opsional, bisa menyusul), Deadline Brief & Konten, serta pilih minimal `1` anggota (`MemberPickerPanel`). |
| 13 | **Atur Tema & Deadline** | `src/features/content/components/ThemeDeadlineModal.tsx` | **Lokal** (`GenbiContext`) | Edit Tema, Deskripsi, Deadline Brief & Konten Final setelah tim terbentuk. |
| 14 | **Upload / Revisi Brief** | `src/features/content/components/BriefModal.tsx` | **Lokal** (`GenbiContext`) | Anggota tim mengisi Ringkasan Konsep (wajib), Target Platform, Link Referensi (opsional, validasi URL `http/https`), Lampiran file (opsional). |
| 15 | **Review & ACC Brief** *(form-like)* | `src/features/content/components/ReviewBriefModal.tsx` | **Lokal** (`GenbiContext`) | Admin Medinkom mengisi Catatan lalu memilih **Minta Revisi** (feedback wajib saat revisi!) atau **ACC Brief**. |
| 16 | **Submit Konten Final** | `src/features/content/components/FinalSubmitModal.tsx` | **Lokal** (`GenbiContext`) | Anggota tim mengirim Link Hasil Konten (wajib URL `http/https`), Caption Publikasi, dan Lampiran file (opsional). |
| 17 | **Generate Banyak Team** *(form-like)* | `src/features/content/components/BatchGeneratorModal.tsx` | **Lokal** (`GenbiContext`) | Konfigurasi mode pembagian (`team_count`/`per_team`), jumlah/orang per tim, prefix & naming (`number`/`alpha`), divisi anchor, include assigned, deadline → Generate Preview → edit nama tim → Simpan Batch. |
| 18 | **Tambah Rekam Jejak** | `src/features/rapor/components/AddActivityModal.tsx` | **Lokal** (`GenbiContext`) | Anggota pilih Kategori (`prestasi`/`kesibukan`), Judul, Tingkat/Jenis (opsi berubah dinamis mengikuti kategori!), Tahun/Periode, Penyelenggara, Bukti Foto (preview Base64 sementara → siap R2 nanti). |

*(Tambahan 1 non-form mutation di `UsersView.tsx`: tombol `toggleUserActiveAction` ikut dipindahkan ke `useMutation` + Sonner toast pada `FORM-02`.)*

---

# 2. Matriks Otorisasi & Hak Akses Fitur (RBAC)

| Modul / Form | Deskripsi Singkat | Aktor yang Berhak Mengakses | Hak Akses / Scope | Endpoint / Action |
|---|---|---|---|---|
| `LoginForm` | Autentikasi NPM + Password | Tamu / Publik | `POST` rate-limited (`5/mnt`) | `authClient.signIn.username` |
| `ChangePasswordForm` | Ubah password mandiri | Semua user terautentikasi | `userId === session.user.id` | `changePasswordAction` |
| `CreateUserModal`, `ImportUsersCsvModal`, `ResetPasswordModal`, `ManageRolesModal`, `ToggleActive` | Manajemen akun & *scoped multi-role* | **`SUPER_USER`** | Full (tolak self-revoke `SUPER_USER` terakhir) | `user.actions.ts`, `role.actions.ts` |
| `CreateEventModal` | Publikasi event baru | `SUPER_USER`, `ADMIN` | `ADMIN` hanya untuk divisinya (`bidang`); `genbi`/`bi` oleh `SUPER_USER` | Adapter konteks → *(target Fase 3: `createEventAction`)* |
| `AttendanceModal` | Form kehadiran event | Semua user terautentikasi | 1× per `(eventId, userId)` | Adapter konteks → *(target Fase 3: `submitAttendanceAction`)* |
| `CreateTaskModal`, `GradeSubmissionModal` | Buat & nilai tugas | `SUPER_USER`, `ADMIN` | `ADMIN` sesuai divisinya | Adapter konteks → *(target Fase 3)* |
| `SubmitTaskModal` | Pengumpulan tugas | Semua user terautentikasi | Milik sendiri | Adapter konteks → *(target Fase 3)* |
| `CreateTeamModal`, `BatchGeneratorModal`, `ThemeDeadlineModal`, `ReviewBriefModal` | Manajemen Team Konten | `SUPER_USER`, `ADMIN (div-medinkom)` | Lintas divisi | Adapter konteks → *(target Fase 4)* |
| `BriefModal`, `FinalSubmitModal` | Pengajuan brief & konten final | Anggota tim terkait, `SUPER_USER`, `ADMIN (div-medinkom)` | `memberIds.includes(user.id)` atau manager konten | Adapter konteks → *(target Fase 4)* |
| `AddActivityModal` | Catat prestasi / kesibukan | Semua user terautentikasi | Milik sendiri (`userId === session.user.id`) | Adapter konteks → *(target Fase 5)* |

---

# 3. Breakdown Pekerjaan Teknis (Epic & Task)

### FORM-00 - Instalasi Library, Provider, Sonner Toast & Standar Pola
- **Aktor Terkait**: Developer / Sistem
- **User Story**:
  > Sebagai *developer*, saya ingin seluruh fondasi `react-hook-form`, `@hookform/resolvers`, `@tanstack/react-query`, dan `sonner` Toast terpasang dan terstandarisasi, sehingga seluruh 18 form mengikuti pola kode, tipe Zod v4, dan umpan balik toast yang seragam.
- **Daftar Pekerjaan**:
  - [ ] **Instalasi Paket** *(belum ada di `package.json`)*:
    ```bash
    npm install react-hook-form @hookform/resolvers @tanstack/react-query sonner
    npm install -D @tanstack/react-query-devtools
    ```
    *(Verifikasi versi `@hookform/resolvers` mendukung **`zod@^4.6.7`** — gunakan v5+.)*
  - [ ] **Backend / Helper Shared**:
    - Buat `src/lib/query-client.ts` memakai pola resmi **TanStack Query v5 App Router**: `environmentManager.isServer()` membuat instance `QueryClient` baru per request di server; singleton di browser; `staleTime: 60 * 1000`.
    - Buat helper kecil `src/lib/action-result.ts`: `unwrapActionResult(promise)` yang melempar `ActionClientError` (menyimpan `message` + `fieldErrors`) bila `!res.ok` — agar Server Action kompatibel bersih dengan `useMutation.onError`!
    - Buat helper `src/lib/mutation-toast.ts` (opsional / wrapper ringan) atau standarkan pola `toastId`:
      - `onMutate`: `return { toastId: toast.loading(loadingMsg) }`
      - `onSuccess`: `toast.success(successMsg, { id: ctx?.toastId })`
      - `onError`: `toast.error(err.message, { id: ctx?.toastId })`
    - Buat query keys terpusat di `src/lib/query-keys.ts` (`["users"]`, `["events"]`, `["tasks"]`, `["content"]`, `["rapor"]`).
    - Tambahkan helper field error mapping `applyServerFieldErrors(error, form.setError)`.
  - [ ] **Frontend & UI**:
    - Tambahkan `<Toaster position="top-right" richColors />` dari `sonner` (atau jalankan `npx shadcn@latest add sonner` untuk wrapper `src/components/ui/sonner.tsx` yang selaras token `--popover`/`--border`/`--radius` di `globals.css`).
    - Buat `src/components/providers/QueryProvider.tsx` (`"use client"`) yang merender `QueryClientProvider` + `<ReactQueryDevtools initialIsOpen={false} />` (hanya `development`).
    - Pasang `<QueryProvider>` dan `<Toaster />` di `src/app/layout.tsx` (membungkus `children` agar `/login` ikut tercover).
    - Buat komponen helper kecil `src/components/ui/field-error.tsx` untuk menampilkan pesan error validasi inline (`text-xs text-destructive role="alert"`).
- **Standar Aturan Zod v4 + RHF + Base UI:**
  - Bila schema memakai `z.coerce`, `.default()`, atau `.transform()`, **jangan** pakai `useForm<z.infer<typeof schema>>()` — biarkan inferred (`useForm({ resolver: zodResolver(schema) })`) atau tulis eksplisit `useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>(...)`.
  - Untuk `<input type="number">`, utamakan `z.number()` + `register("field", { valueAsNumber: true })`.
  - Untuk `<Select>` dari `@base-ui/react` (`shadcn base-mira`), **wajib** bungkus dengan **`<Controller />`**.
- **Acceptance Criteria**:
  - `react-hook-form`, `@hookform/resolvers`, `@tanstack/react-query`, dan `sonner` terinstal tanpa conflict peer-dependency pada React `19.3.1` & Zod `4.6.7`.
  - `<QueryProvider>` dan `<Toaster />` aktif di `/login` dan seluruh route `(portal)` tanpa error hydration.
  - `npx tsc --noEmit` & `npm run lint` tetap bersih tanpa error baru.

---

### FORM-01 - Wave 1A: Rewrite Form Autentikasi (`LoginForm` & `ChangePasswordForm`)
- **Aktor Terkait**: Tamu, Semua User Terautentikasi
- **User Story**:
  > Sebagai *pengguna GENergy*, saya ingin login dan mengubah password dengan validasi instan per-field serta notifikasi toast status proses (*loading → success / error*), sehingga pengalaman masuk dan pengelolaan keamanan terasa jelas dan responsif.
- **Daftar Pekerjaan**:
  - [ ] **Backend & Schema**:
    - Gunakan ulang `loginSchema` & `changePasswordSchema` di `src/features/auth/schemas/auth.schema.ts` (tidak perlu ubah kontrak `changePasswordAction`).
    - Buat hook mutasi `src/features/auth/hooks/use-auth-mutations.ts`:
      - `useLoginMutation()`: memanggil `authClient.signIn.username`, memetakan status `429`, `5xx`, dan `401` generik (`"NPM atau password salah."`) ke `Error` yang jelas, serta mengelola `toast.loading` → `toast.success` / `toast.error`.
      - `useChangePasswordMutation()`: membungkus `changePasswordAction` via `unwrapActionResult`, plus toast `loading` → `success` / `error`.
  - [ ] **Frontend & UI**:
    - Rewrite `src/features/auth/components/LoginForm.tsx` & `src/features/auth/view/LoginView.tsx`:
      - Ganti `identifier`, `password`, `isSubmitting`, `error` `useState` → `useForm` (`zodResolver(loginSchema)`) + `useLoginMutation()`.
      - Sisakan `showPassword` (`useState(false)` karena UI murni).
      - Tampilkan error inline di bawah NPM/Password + `role="alert"` untuk `errors.root`.
      - Sukses → `router.replace("/portal")` + `router.refresh()`.
    - Rewrite `src/features/auth/components/ChangePasswordForm.tsx`:
      - Ganti `currentPassword`, `newPassword`, `confirmPassword`, `submitting`, `error`, `success` `useState` → `useForm` (`zodResolver(changePasswordSchema)`) + `useChangePasswordMutation()`.
      - Sisakan `showPasswords` (`useState(false)`).
      - Sukses → `form.reset()`, toast sukses, `router.refresh()` (banner `mustChangePassword` hilang otomatis).
- **Acceptance Criteria**:
  - Submit form login kosong menampilkan error inline Bahasa Indonesia tanpa memanggil network.
  - Password salah menampilkan toast error & alert generik (tidak membocorkan eksistensi NPM); rate limit `429` menampilkan pesan tunggu 1 menit.
  - `ChangePasswordForm` menolak konfirmasi yang berbeda & password baru yang sama dengan password lama secara instan di client *dan* server.
  - Total `useState` pada `LoginView` turun dari `5` → `1` (`showPassword`); pada `ChangePasswordForm` turun dari `7` → `1` (`showPasswords`).

---

### FORM-02 - Wave 1B: Rewrite Manajemen Akun & Role (`Users`)
- **Aktor Terkait**: `SUPER_USER`
- **User Story**:
  > Sebagai *Super User*, saya ingin seluruh modal manajemen akun (`Create`, `Import CSV`, `Manage Roles`, `Reset Password`) dan aksi aktif/nonaktif berjalan melalui RHF + `useMutation` dengan toast yang konsisten dan auto-reset form saat modal ditutup/sukses.
- **Daftar Pekerjaan**:
  - [ ] **Backend & Hooks**:
    - Gunakan ulang skema di `src/features/users/schemas/user.schema.ts` (tambahkan `importCsvFormSchema` untuk field `csvText` + `defaultPassword` yang mem-parse & memvalidasi format baris).
    - Buat `src/features/users/hooks/use-user-mutations.ts` berisi:
      - `useCreateUserMutation()`
      - `useImportUsersCsvMutation()`
      - `useGrantUserRoleMutation()`
      - `useRevokeUserRoleMutation()`
      - `useResetPasswordMutation()`
      - `useToggleUserActiveMutation()`
    - Seluruh mutasi memanggil `queryClient.invalidateQueries({ queryKey: queryKeys.users })` + `router.refresh()` + toast `loading`/`success`/`error` berbasis `toastId`.
  - [ ] **Frontend & UI**:
    - `CreateUserModal.tsx`: ganti `8` `useState` → `useForm` + `<Controller>` untuk `<Select>` Divisi + reset otomatis saat sukses/tutup.
    - `ImportUsersCsvModal.tsx`: ganti `4` `useState` → `useForm` (simpan `result` ringkasan import di UI state dari `mutation.data` — tanpa `useState` ekstra!).
    - `ManageRolesModal.tsx`: gunakan `useForm` untuk form *Grant Role* (`<Controller>` untuk `role` & `divisionId`, `useWatch` menyembunyikan `divisionId` saat `SUPER_USER`) + `useRevokeUserRoleMutation` untuk tombol **Cabut** (simpan ID yang sedang diproses dari `revokeMutation.variables?.userRoleId`).
    - `ResetPasswordModal.tsx`: ganti `3` `useState` → `useForm` + `useResetPasswordMutation`.
    - `UsersView.tsx`: pindahkan `toggleUserActiveAction` ke `useToggleUserActiveMutation` (hapus `togglingId` & `error` manual!).
- **Acceptance Criteria**:
  - Menutup dan membuka ulang setiap modal tidak menyisakan nilai/error lama (*stale state*).
  - `ManageRolesModal` menyembunyikan dropdown Divisi saat `SUPER_USER` dipilih dan melampirkan `divisionId: null`.
  - Setiap aksi *Grant*, *Revoke*, *Create*, *Import*, *Reset*, dan *Toggle Active* menampilkan **tepat 1** toast *loading* yang berubah menjadi *success* atau *error*.
  - `UsersTable` langsung merefleksikan data terbaru pasca mutasi tanpa reload manual browser.

---

### FORM-03 - Wave 2A: Rewrite Form Events (`CreateEventModal` & `AttendanceModal`)
- **Aktor Terkait**: `SUPER_USER`, `ADMIN`, `ANGGOTA`
- **User Story**:
  > Sebagai *pengurus & anggota*, saya ingin form pembuatan event dan absensi memiliki validasi yang ketat (termasuk range poin & syarat divisi) serta umpan balik toast, dengan adapter mutasi yang siap disambungkan ke database di Fase 3.
- **Daftar Pekerjaan**:
  - [ ] **Schema & Hooks**:
    - Buat `src/features/events/schemas/event.schema.ts`:
      - `createEventSchema` (dengan `.refine` mewajibkan `divisionId` bila `category === "bidang"`, `pointsReward` int `1–50`).
      - `attendanceSchema` (`eventId`, `status`, `notes` dengan `.refine` menyarankan/mewajibkan alasan bila `izin`/`sakit`, `proofFileName`).
    - Buat `src/features/events/hooks/use-event-mutations.ts` (`useCreateEventMutation`, `useSubmitAttendanceMutation`) yang sementara membungkus callback `GenbiContext` ke dalam `Promise` async + toast `loading`/`success`/`error` + `invalidateQueries({ queryKey: queryKeys.events })`.
  - [ ] **Frontend & UI**:
    - Rewrite `CreateEventModal.tsx` (`6` `useState` → `0`, gunakan `useWatch` untuk `category`, `{ valueAsNumber: true }` untuk `pointsReward`, dan reset penuh ke `defaultValues` pasca sukses — memperbaiki bug reset lama!).
    - Rewrite `AttendanceModal.tsx` (`3` `useState` → `0`, gunakan `<Controller>` / `setValue` untuk tombol toggle `hadir`/`izin`/`sakit` dan input file bukti).
- **Acceptance Criteria**:
  - `pointsReward` di luar `1–50` atau judul `< 3` karakter ditolak inline sebelum mutasi jalan.
  - Pasca submit sukses, `pointsReward`, `eventDate`, `category`, dan `divisionId` ikut ter-reset ke nilai default.
  - Seluruh submit menampilkan toast `loading` → `success` / `error`.

---

### FORM-04 - Wave 2B: Rewrite Form Tasks (`CreateTaskModal`, `SubmitTaskModal`, `GradeSubmissionModal`)
- **Aktor Terkait**: `SUPER_USER`, `ADMIN`, `ANGGOTA`
- **User Story**:
  > Sebagai *manager & anggota*, saya ingin validasi pembuatan tugas, pengumpulan (link/file/teks), dan penilaian skor (`0..maxPoints`) ditangani otomatis oleh RHF + Zod + TanStack Query.
- **Daftar Pekerjaan**:
  - [ ] **Schema & Hooks**:
    - Buat `src/features/tasks/schemas/task.schema.ts`:
      - `createTaskSchema` (`title`, `description`, `divisionId?`, `deadline`, `maxPoints` `1–50`, `submissionType`).
      - `submitTaskSchema` (cek `content` atau `fileName` wajib; jika `submissionType === "link"`, validasi protokol `https://`/`http://`).
      - `createGradeSubmissionSchema(maxPoints)` (dynamic Zod schema agar `0 <= score <= task.maxPoints`).
    - Buat `src/features/tasks/hooks/use-task-mutations.ts` (`useCreateTaskMutation`, `useSubmitTaskMutation`, `useGradeSubmissionMutation`).
  - [ ] **Frontend & UI**:
    - Rewrite `CreateTaskModal.tsx`, `SubmitTaskModal.tsx`, dan `GradeSubmissionModal.tsx` (hapus controlled props `score`/`feedback`/`onScoreChange`/`onFeedbackChange` dari `TasksView` — state form tinggal di dalam modal!).
    - Bersihkan `useState` yang tidak lagi diperlukan di `TasksView.tsx`.
- **Acceptance Criteria**:
  - Mengumpulkan tugas bertipe `link` dengan teks non-URL atau `javascript:` ditolak validasi inline.
  - Memberi nilai melebihi `task.maxPoints` atau negatif ditolak sebelum disimpan.
  - State penilaian otomatis ter-reset ketika berganti submission lain (`form.reset` pada perubahan `submission.id`).

---

### FORM-05 - Wave 3A: Rewrite Form Team Konten (`6` Modal)
- **Aktor Terkait**: `SUPER_USER`, `ADMIN (div-medinkom)`, Anggota Tim
- **User Story**:
  > Sebagai *Admin Medinkom & anggota tim*, saya ingin keenam modal alur Team Konten tervalidasi rapi (termasuk URL `http/https`, minimal 1 anggota tim, feedback wajib saat revisi) sehingga mengurangi drastis jumlah `useState` di `ContentView.tsx`.
- **Daftar Pekerjaan**:
  - [ ] **Schema & Hooks**:
    - Buat `src/features/content/schemas/content.schema.ts`:
      - `createTeamSchema` (`teamName` wajib, `memberIds` array `min 1`, `pointsReward` `5–50`, `theme`/`description`/`briefDeadline`/`contentDeadline` opsional).
      - `themeDeadlineSchema`.
      - `briefSchema` (`summary` wajib min 10 karakter, `targetPlatform`, `refLink` opsional dengan whitelist `http/https`, `fileName`).
      - `reviewBriefSchema` (`decision: "brief_acc" | "revision"`, `feedback` — wajib min 5 karakter jika `decision === "revision"`!).
      - `finalSubmitSchema` (`contentLink` wajib URL `http/https`, `caption`, `fileName`).
      - `batchGeneratorSchema` (`batchMode`, `batchTeamCount`/`batchMembersPerTeam` min 1, `batchPrefix`, `batchNaming`, `batchAnchorDivision`, `batchIncludeAssigned`, deadlines).
    - Buat `src/features/content/hooks/use-content-mutations.ts` untuk seluruh 6 mutasi + toast.
  - [ ] **Frontend & UI**:
    - Rewrite `CreateTeamModal.tsx` (integrasikan `MemberPickerPanel` lewat `<Controller>`), `ThemeDeadlineModal.tsx`, `BriefModal.tsx`, `FinalSubmitModal.tsx`, `ReviewBriefModal.tsx` (bungkus dalam `<form>` + tombol dual decision yang validasi `feedback` saat revisi), dan `BatchGeneratorModal.tsx` (config form dikelola RHF + preview buckets lewat `useFieldArray`!).
    - **Hapus controlled form state berlebih dari `ContentView.tsx`** (target turun drastis dari **`15` `useState`** menjadi hanya state modal aktif & filter tab `<= 5` `useState`!).
- **Acceptance Criteria**:
  - `Minta Revisi` pada `ReviewBriefModal` tanpa feedback ditolak inline.
  - `refLink` dan `contentLink` menolak skema berbahaya selain `http://` dan `https://`.
  - `ContentView.tsx` memiliki `<= 5` `useState` tersisa.

---

### FORM-06 - Wave 3B: Rewrite Form Rapor (`AddActivityModal`)
- **Aktor Terkait**: Semua User Terautentikasi
- **User Story**:
  > Sebagai *anggota*, saya ingin mencatat prestasi atau kesibukan dengan dropdown kategori/tingkat yang tersinkronisasi otomatis dan validasi file gambar yang aman.
- **Daftar Pekerjaan**:
  - [ ] **Schema & Hooks**:
    - Buat `src/features/rapor/schemas/rapor.schema.ts` (`addActivitySchema`: `type`, `title`, `categoryOrLevel`, `organizer`, `periodOrYear`, `fileName?`, `proofImageUrl?`, validasi ekstensi & ukuran foto maks `5 MB`).
    - Buat `src/features/rapor/hooks/use-rapor-mutations.ts` (`useAddActivityMutation`).
  - [ ] **Frontend & UI**:
    - Rewrite `AddActivityModal.tsx` (`6` `useState` → `0` field state; pakai `useWatch` untuk `type` dan `setValue("categoryOrLevel", ...)` saat `type` berubah agar opsi Tingkat/Jenis selalu sinkron!).
    - Validasi ukuran file `<= 5 MB` dan MIME (`image/jpeg`, `image/png`, `image/webp`) sebelum membaca `FileReader`.
- **Acceptance Criteria**:
  - Mengubah Kategori dari `Prestasi` ke `Kesibukan` otomatis mereset nilai `Tingkat/Jenis` ke default kategori baru.
  - File non-gambar atau `> 5 MB` ditolak dengan pesan error & toast error.

---

### FORM-07 - QA, Konsistensi & Verifikasi Akhir
- **Aktor Terkait**: Developer / QA
- **Daftar Pekerjaan**:
  - [ ] Pastikan seluruh `18` form menggunakan `FieldError` & styling token palet shadcn/ui (`border-border`, `text-destructive`, `bg-primary`, `text-muted-foreground` — bukan lagi hardcoded `rose-*` / `#00338D` baru).
  - [ ] Audit tidak ada duplikasi `toast` dan tidak ada toast *loading* yang tidak ditutup pada skenario error/timeout.
  - [ ] Uji manual seluruh `18` alur form (valid, invalid inline, error server/simulasi, reset saat tutup modal, loading double-submit guard).
  - [ ] Jalankan `npx tsc --noEmit`, `npm run lint`, dan cek bahwa tidak ada error baru.
  - [ ] Verifikasi penurunan `useState` di `src/` (target dari `105` menjadi `< 45`).
- **Acceptance Criteria**:
  - `npx tsc --noEmit` → `exit code 0`.
  - Tidak ada error ESLint baru pada file yang dimodifikasi.
  - `100%` form (`16` `<form>` + `2` form-like) lulus uji *happy path* + *invalid input* + *loading/error toast*.

---

# 4. Dependency, Urutan Pengerjaan & Risiko

## Urutan Eksekusi
```text
FORM-00 (Install RHF + Resolver + TanStack Query + Sonner + QueryProvider + Helpers)
   │
   ├──► FORM-01 (Wave 1A: LoginForm, ChangePasswordForm — Backend Nyata)
   ├──► FORM-02 (Wave 1B: Users & Roles 4 Modal + ToggleActive — Backend Nyata)
   │
   ├──► FORM-03 (Wave 2A: CreateEventModal, AttendanceModal — Adapter -> Siap Fase 3)
   ├──► FORM-04 (Wave 2B: CreateTask, SubmitTask, GradeSubmission — Adapter -> Siap Fase 3)
   │
   ├──► FORM-05 (Wave 3A: Content 6 Modal + Rapikan ContentView — Adapter -> Siap Fase 4)
   ├──► FORM-06 (Wave 3B: AddActivityModal — Adapter -> Siap Fase 5)
   │
   └──► FORM-07 (QA End-to-End, Audit Toast & Typecheck/Lint)
```

## Blokir & Dependensi
- `FORM-00` adalah prasyarat mutlak untuk seluruh Wave (`FORM-01` s.d. `FORM-06`).
- **Wave 1 (`FORM-01`, `FORM-02`)** dikerjakan paling dulu karena langsung berdampak ke database Neon & keamanan autentikasi nyata.
- **Wave 2 & 3 (`FORM-03`–`FORM-06`)** dapat dikerjakan paralel antar fitur dan tetap menjaga fungsionalitas `GenbiContext` sampai endpoint Prisma Fase 2–5 selesai — saat endpoint nyata siap, **cukup ubah isi `mutationFn` di folder `hooks/` masing-masing fitur** tanpa menyentuh JSX form!

## Potensi Risiko Teknis & Mitigasi
| Risiko | Dampak | Mitigasi |
|---|---|---|
| **Mismatch tipe `zodResolver` dengan Zod v4 (`^4.6.7`)** | Error TypeScript `Resolver<...> is not assignable` saat memakai `z.coerce` / `.default()` | Pakai `valueAsNumber: true` + `z.number()`, atau biarkan generic `useForm` di-infer dari `zodResolver`, atau tulis `useForm<z.input<S>, unknown, z.output<S>>()` |
| **Dual-cache (`revalidatePath` vs `invalidateQueries`) pada Wave 1 (`users`)** | Data tabel tampak berbeda sementara antara RSC props dan client cache | Untuk Wave 1 yang masih memakai Server Component props + `router.refresh()`, gunakan `useMutation` sebagai orkestrator mutasi + toast (jangan duplikasi `useQuery` di halaman yang sama hingga migrasi ke `/api/*` dilakukan) |
| **Integrasi `@base-ui/react` `<Select>` dengan RHF** | Nilai select tidak terbaca oleh `register()` | Wajib gunakan `<Controller control={form.control} name="..." />` |
| **Stale form state saat modal ditutup/ganti target (`ManageRoles`, `ResetPassword`, `GradeSubmission`)** | Input masih berisi nilai user/submission sebelumnya | Panggil `form.reset(nextDefaults)` saat modal dibuka/berganti ID target atau unmount isi modal saat `!open` |
| **Toast macet di state `loading`** | UX buruk bila Server Action melempar exception atau timeout jaringan | Selalu bungkus Server Action dengan `unwrapActionResult` agar error masuk ke `onError` & memanggil `toast.error(..., { id: ctx?.toastId })` |

---

## Referensi Resmi
- **React Hook Form — Zod v4 Integration & TypeScript `z.input`/`z.output`:** https://react-hook-form.com/integrations/zod
- **TanStack Query v5 — Next.js App Router SSR Setup & `useMutation`:** https://nextjs.org/docs/app/guides/client-side-data-fetching/tanstack-query & https://tanstack.com/query/latest/docs/framework/react/reference/functions/useMutation
- **shadcn/ui — Sonner Toast Setup:** https://github.com/shadcn-ui/ui/blob/main/apps/v4/content/docs/components/aria/sonner.mdx
- **Sonner Docs — Updating Toasts by `id`:** https://sonner.emilkowal.ski/other
