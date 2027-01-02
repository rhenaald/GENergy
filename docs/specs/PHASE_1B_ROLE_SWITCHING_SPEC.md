> **Dokumen Spesifikasi:** `docs/specs/PHASE_1B_ROLE_SWITCHING_SPEC.md`  
> **PRD Acuan:** [PRD_V2.md](../PRD_V2.md) (merujuk ke [PRD.md](../PRD.md) & [PHASE_1_AUTH_SPEC.md](./PHASE_1_AUTH_SPEC.md))  
> **Target Stack:** Next.js `16.5.3` (`src/proxy.ts`, React `19.3.1`), Better Auth `^1.7.32`, Prisma `^7.10.1` (`@prisma/adapter-neon`), PostgreSQL (Neon), Zod `^4.6.7`, TanStack Query + React Hook Form + Sonner, shadcn/ui (`base-mira`)  
> **Status:** Ready for Implementation (Fokus Fase 1B: Post-Login Role Selection, 5-Role Scoped RBAC, Role Switcher, dan Strict Multi-Layer Access Enforcement)

---

# 1. Konteks & Visi Produk

## 1.1 Tentang Aplikasi & Konteks Perubahan (Delta dari Baseline Codebase)

**GENergy** adalah portal manajemen internal organisasi **GenBI (Generasi Baru Indonesia) Universitas Siliwangi**. Pada implementasi fondasi awal (*baseline* saat ini di repositori), sistem masih menggunakan **3 enum role (`SUPER_USER`, `ADMIN`, `ANGGOTA`)** dengan dua celah arsitektural kritis terhadap kebutuhan organisasi nyata yang dirumuskan pada [PRD_V2.md](../PRD_V2.md):

1. **Pencampuran Hak Akses (*Privilege Union*) & Hardcode Divisi:**  
   Di [src/lib/permissions.ts](../../src/lib/permissions.ts), fungsi seperti `canMonitorMembers(roles)` dan `canManageContent(roles)` memeriksa **gabungan seluruh `activeRoles[]`** milik user sekaligus serta men-*hardcode* `div-msdm` / `div-branding`. Akibatnya, jika **Raihan** adalah `ANGGOTA` divisi MSDM sekaligus `PIC_MONITORING` untuk bidang Branding & Marketing, seluruh menu dan kewenangan PIC langsung terbuka bercampur dengan mode Anggota.
2. **Struktur Role Organisasi Belum Merepresentasikan 5 Aktor Final & Belum Ada Gerbang Pemilihan Role:**  
   Saat ini belum ada mekanisme **Post-Login Role Context Selection (`/select-role`)**, belum ada penyimpanan **`Session.activeUserRoleId`** di database, belum ada pemisahan peran **`KEPALA_BIDANG`**, **`PIC_MONITORING`**, dan **`KETUA`** (peng-ACC Program Kerja yang dapat di-*reassign* oleh `ADMIN`/Medinkom), serta belum ada *enforcement* HTTP `403 Forbidden` berbasis Next.js `forbidden()`.

Dokumen ini menjadi panduan teknis langkah demi langkah untuk merealisasikan **pemilihan konteks role pasca-login (`/select-role`)**, **perpindahan role aktif di dalam portal (*Role Context Switcher*)**, **migrasi aman ke 5-Role Scoped RBAC**, dan **penegakan otorisasi ketat (*zero privilege leakage*)** di seluruh lapisan aplikasi.

## 1.2 Tujuan & Sasaran Fase 1B

- **Isolasi Konteks Role Aktif (*Single Active Role Context*):** Setiap sesi login hanya boleh mengaktifkan **tepat 1 `UserRole`** pada satu waktu (`Session.activeUserRoleId`), dan seluruh UI, route, action, serta query data **hanya** membaca izin dari `activeRole` tersebut — **bukan** gabungan `activeRoles[]`.
- **Alur Masuk Terarah Pasca-Login (`/select-role`):**
  - User dengan **1 role aktif** langsung masuk ke portal dengan role tersebut terpasang otomatis.
  - User dengan **>= 2 role aktif** wajib memilih role terlebih dahulu di halaman `/select-role` sebelum dapat mengakses fitur portal mana pun (kecuali pemaksaan ganti password awal di `/settings`).
  - User dengan **0 role aktif** ditolak dengan halaman **403 Forbidden** yang informatif.
- **Zero Unauthorized Access (4-Layer Enforcement):** Tidak ada pengguna yang dapat mengakses halaman, tombol UI, `?tab=` query param, Server Action, Route Handler, maupun data lintas divisi yang bukan kewenangan `activeRole`-nya — baik melalui UI normal maupun akses URL langsung / manipulasi payload.
- **Pertahankan Kode Modul Terparkir (*Zero Deletion*):** Fitur legacy yang belum menjadi prioritas fase ini (`tasks`, `content`, `rapor` legacy) tetap dipertahankan filenya di repositori sesuai keputusan user, namun disembunyikan dan dikunci secara aman melalui **Feature Flags** (`src/lib/features.ts`).

## 1.3 Target Pengguna (User Personas — 5 Role Final + Tamu)

| Persona / `RoleType` | Scope (`UserRole.divisionId`) | Peta Kewenangan Inti | Better Auth `user.role` |
|---|---|---|---|
| **Anggota GenBI** (`ANGGOTA`) | *Home Division* (`user.divisionId` non-null) | Absensi mandiri pada event terbuka (foto/GPS, tanpa approval), dashboard personal, rekap kehadiran pribadi, profil & password (`/settings`). | `"anggota"` |
| **Kepala Bidang** (`KEPALA_BIDANG`) | 1 Bidang spesifik (wajib non-null) | Melihat daftar anggota bidangnya, membuat event skala bidangnya, mengajukan **Program Kerja (`proker`)** ke Ketua, melihat absensi anggota bidangnya. | `"anggota"` |
| **PIC Monitoring** (`PIC_MONITORING`) | 1 Bidang target pantauan (wajib non-null, bisa berbeda dari `user.divisionId` asal) | **Read-only** data kehadiran, event, dan anggota bidang yang di-PIC-kan; **unduh/ekspor laporan** bidang target; membuat & mengelola **Laporan Kinerja (`PerformanceReport`)** untuk dibaca Ketua. | `"anggota"` |
| **Ketua Umum / Organisasi** (`KETUA`) | Global (`null`) | Melakukan **ACC / Tolak Program Kerja** dari seluruh bidang, melihat seluruh **Laporan Kinerja PIC** lintas bidang, monitoring ringkasan organisasi. Dapat di-*reassign* oleh `ADMIN`. | `"anggota"` |
| **Admin Sistem / Kabid Medinkom** (`ADMIN`) | Global (`null`) | Kelola akun user (CRUD, CSV import, reset password, aktif/nonaktif), assign/revoke role termasuk *reassign* `KETUA`, kelola audit log, buat event skala seluruh anggota & Bank Indonesia. | `"admin"` |
| **Tamu / Belum Terautentikasi** | — | Hanya halaman landing (`/`) dan login (`/login`). | — |

> [!IMPORTANT]
> **Pemisahan `User.divisionId` vs `UserRole.divisionId` (Scope):**
> - `User.divisionId` menyimpan **divisi asal keanggotaan** (contoh: Raihan berasal dari `div-msdm`).
> - `UserRole.divisionId` menyimpan **divisi cakupan (*scope*) jabatan/role tersebut** (contoh: role `PIC_MONITORING` milik Raihan memiliki `UserRole.divisionId = "div-branding"`).
> - Penamaan kolom `divisionId` pada model `UserRole` dipertahankan agar kompatibel dengan partial unique index `uq_active_user_role` di migrasi SQL existing tanpa risiko kehilangan data.

> [!CAUTION]
> **Aturan Keamanan Better Auth Admin Plugin:**  
> Di `src/lib/auth.ts`, plugin `admin` memberikan izin API manajemen user (`createUser`, `setUserPassword`, `banUser`) kepada role Better Auth yang terdaftar di `adminRoles`. Oleh karena itu, **HANYA `RoleType.ADMIN`** (Kabid Medinkom) yang dipetakan ke `user.role = "admin"`. `KETUA`, `KEPALA_BIDANG`, `PIC_MONITORING`, dan `ANGGOTA` **wajib** dipetakan ke `"anggota"` pada tabel `User.role` sehingga `KETUA` tidak pernah bisa memanggil endpoint admin Better Auth.

---

# 2. Matriks Otorisasi & Hak Akses Fitur (RBAC)

## 2.1 Peta Permission Key Granular

Seluruh pengecekan di kode **dilarang** men-*hardcode* string divisi (`"div-msdm"`, `"div-branding"`) atau memeriksa array `activeRoles[]`. Semua layer wajib memanggil evaluator izin berbasis `PermissionKey` terhadap **`session.user.activeRole`**.

```ts
// Daftar PermissionKey resmi pada src/lib/permissions.ts
export type PermissionKey =
  | "portal:view"
  | "attendance:submit_self"       // Absen event mandiri (foto/GPS, tanpa approval)
  | "attendance:view_self"         // Riwayat absen pribadi
  | "division_members:view_scoped" // Lihat anggota sesuai activeRole.divisionId
  | "division_events:create_scoped"// Buat event skala activeRole.divisionId
  | "division_events:view_scoped"  // Lihat event & rekap absen activeRole.divisionId
  | "proker:create_scoped"         // Ajukan proker untuk activeRole.divisionId
  | "proker:review_all"            // ACC / Tolak proker seluruh bidang (KETUA)
  | "pic_report:manage_scoped"     // CRUD Laporan Kinerja bidang target (PIC_MONITORING)
  | "pic_report:export_scoped"     // Unduh laporan kinerja bidang target (PIC_MONITORING)
  | "pic_report:view_all"          // Baca seluruh Laporan Kinerja PIC & monitoring lintas bidang
  | "global_events:manage"         // Buat/kelola event skala seluruh anggota & BI
  | "users:manage"                 // CRUD user, CSV import, toggle aktif, reset password
  | "roles:manage"                 // Grant/revoke role & reassign KETUA
  | "audit:view"                   // Lihat AuditLog sistem
  | "settings:self";               // Ubah profil dasar & ganti password sendiri
```

## 2.2 Matriks Hak Akses per Active Role

| Modul / Fitur | Deskripsi Singkat | Aktor yang Berhak (`activeRole.role`) | Hak Akses (CRUD / Scope) | Route / Endpoint / Action Scope |
|---|---|---|---|---|
| **Landing & Auth Login** | Halaman publik & autentikasi NPM + password | Tamu (Unauthenticated) | Read & Sign-In (`POST /api/auth/sign-in/username`) | `/`, `/login`, `/api/auth/[...all]` |
| **Role Selection Page** | Memilih konteks role masuk bagi user multi-role | User terautentikasi dengan `activeRoles.length >= 2` (atau melihat/ganti dari `>= 2` role) | Read `activeRoles`, Update `Session.activeUserRoleId` (milik sendiri saja) | `/select-role`, `switchActiveRoleAction` |
| **Role Context Switcher** | Dropdown/dialog pindah role aktif di sidebar/header | User terautentikasi dengan `activeRoles.length >= 2` | Update `Session.activeUserRoleId` + clear cache klien | `RoleSwitcher`, `switchActiveRoleAction` |
| **Pengaturan Akun Sendiri** | Ubah nama/prodi & ganti password (termasuk *forced first-login*) | `ANGGOTA`, `KEPALA_BIDANG`, `PIC_MONITORING`, `KETUA`, `ADMIN` (bahkan sebelum memilih role jika `mustChangePassword = true`) | Update profil/password **milik `session.user.id` sendiri** | `/settings`, `changePasswordAction`, `updateProfileAction` |
| **Dashboard Portal** | Ringkasan KPI & aktivitas sesuai `activeRole` | Semua 5 role (setelah `activeRole` terpilih) | Read-only terfilter oleh `activeRole.role` & `activeRole.divisionId` | `/portal` (`?tab=dashboard` / default) |
| **Event & Absensi Mandiri** | Daftar event yang relevan + submit absensi mandiri (foto/GPS, auto-recorded tanpa approval) | `ANGGOTA` (utama), serta mode lain jika hadir sebagai peserta bila diaktifkan di Fase 2; di portal mode `ANGGOTA` melihat event global & divisinya | Read event eligible, Create absensi diri sendiri (`userId = session.user.id`) | `/portal?tab=events` / `/events` *(saat Fase 2 dibuka)* |
| **Manajemen Bidang & Pengajuan Proker** | Lihat anggota bidang, buat event skala bidang, ajukan Program Kerja ke Ketua | `KEPALA_BIDANG` | Read/Create/Update **terkunci ke `divisionId = activeRole.divisionId`** | `/portal?tab=division` / `/proker` *(guard ketat `KEPALA_BIDANG`)* |
| **Approval Program Kerja & Monitoring Lintas Bidang** | Review, ACC (approve), atau tolak Proker dari Kabid; baca semua Laporan Kinerja PIC | `KETUA` | Read semua bidang & `PerformanceReport`; Update status `ProgramKerja` (`APPROVED` / `REJECTED`) | `/proker/review`, `/monitoring/ketua` *(guard ketat `KETUA`)* |
| **Monitoring & Laporan Kinerja PIC** | Pantau kehadiran/event 1 bidang target, unduh laporan bidang, tulis/edit Laporan Kinerja untuk Ketua | `PIC_MONITORING` | Read-only data event/kehadiran/anggota `divisionId = activeRole.divisionId`; Export laporan bidang target; CRUD `PerformanceReport` milik `divisionId` target | `/portal?tab=monitoring` / `/monitoring`, `exportDivisionReportAction`, `upsertPerformanceReportAction` |
| **Event Global & Bank Indonesia** | Buat/kelola event skala seluruh anggota GenBI dan kegiatan Bank Indonesia | `ADMIN` | CRUD event global (`divisionId = null`, scope `ALL_MEMBERS` / `BANK_INDONESIA`) | `/events/manage` *(guard ketat `ADMIN`)* |
| **Manajemen User & Role (+ Reassign Ketua)** | Tambah/edit/import CSV user, reset password, toggle aktif, grant/revoke 5 role, reassign `KETUA` | `ADMIN` | Full CRUD User & `UserRole` (dengan pengaman anti-lockout admin terakhir) | `/users`, `user.actions.ts`, `role.actions.ts` |
| **Audit Log Keamanan** | Riwayat aksi sensitif (login, switch role, reset password, grant/revoke role, ACC proker) | `ADMIN` | Read-only seluruh log & filter | `/audit` |
| **Modul Terparkir (Feature Flag OFF)** | `tasks`, `content`, `rapor` legacy | **Tidak ada aktor** selama flag `false` (kode tetap disimpan) | Terblokir (`notFound()` / disembunyikan dari UI) | `/portal?tab=tasks\|content\|rapor` (Flag `FEATURES.TASKS_MODULE` dll = `false`) |

## 2.3 Arsitektur Penegakan Keamanan 4 Lapis (*Zero Unauthorized Access Model*)

Mengikuti prinsip keamanan resmi Next.js App Router (Data Access Layer & Partial Rendering protection), otorisasi **tidak pernah** bergantung pada satu lapisan saja:

```
Request User ──▶ [Lapis 1: src/proxy.ts]
                   └─ Cek session cookie & guard halaman publik/privat (/select-role termasuk).
                 │
                 ▼
                 [Lapis 2: RSC Page / DAL (auth-guard.ts + next/navigation forbidden())]
                   ├─ Resolusi activeRole dari DB Session.activeUserRoleId (bukan cookie klien!).
                   ├─ Jika activeRoles >= 2 & activeRole === null ──▶ redirect("/select-role").
                   ├─ Jika activeRoles === 0 ──▶ forbidden() (HTTP 403).
                   ├─ Setiap page.tsx & setiap ?tab= memanggil requireActivePermission(...).
                   └─ Gagal izin ──▶ forbidden() merender src/app/forbidden.tsx (HTTP 403).
                 │
                 ▼
                 [Lapis 3: UI & Client Cache Isolation]
                   ├─ PortalShell / Sidebar / MobileBottomNav / CommandPalette hanya menerima
                   │  nav items yang sudah difilter terhadap sessionUser.activeRole di server/helper.
                   └─ Saat pindah role: queryClient.clear() + router.refresh() agar cache data role lama musnah.
                 │
                 ▼
                 [Lapis 4: Server Actions, Route Handlers & Prisma Query Scope]
                   ├─ Setiap "use server" action memanggil requireActivePermissionForAction(...).
                   ├─ Jika activeRole di DB sudah dicabut admin di tengah sesi ──▶ langsung ditolak (ForbiddenError / 403).
                   └─ Untuk KEPALA_BIDANG & PIC_MONITORING, divisionId query diambil paksa dari
                      session.user.activeRole.divisionId (mengabaikan parameter divisionId dari client!).
```

> [!WARNING]
> **Pencegahan Jebakan *Partial Rendering* Next.js:**  
> Di Next.js App Router, `(portal)/layout.tsx` **tidak selalu dieksekusi ulang** pada navigasi antar-halaman di dalam route group `(portal)`, dan tidak memblokir pemanggilan langsung Server Action. Oleh karena itu:
> 1. `(portal)/layout.tsx` **hanya** bertugas mengecek sesi, status `mustChangePassword`, serta menyusun shell tampilan (`PortalShell`).
> 2. **Setiap `page.tsx`** (seperti `users/page.tsx`, `audit/page.tsx`, `portal/page.tsx`, dan halaman-halaman baru) serta **setiap Server Action** wajib memanggil fungsi guard (`requireActivePermission` / `requireActivePermissionForAction`) secara mandiri.

---

# 3. Breakdown Pekerjaan Teknis (Epic & Task)

### RSW-01 - Migrasi Skema Database 5 Role & `Session.activeUserRoleId`
- **Aktor Terkait:** `ADMIN`, seluruh user terautentikasi
- **User Story:**
  > Sebagai pengembang sistem, saya ingin struktur database PostgreSQL menyimpan 5 role final beserta konteks `activeUserRoleId` pada sesi aktif, sehingga status role yang sedang dipakai tervalidasi secara konsisten dan aman di sisi server.
- **Daftar Pekerjaan:**
  - [ ] **Backend & Database**:
    - Perbarui `prisma/schema.prisma`:
      - Ubah `enum RoleType` menjadi: `ANGGOTA`, `KEPALA_BIDANG`, `PIC_MONITORING`, `KETUA`, `ADMIN`.
      - Tambahkan field opsional `activeUserRoleId String?` beserta index `@@index([activeUserRoleId])` dan relasi `activeUserRole UserRole? @relation("SessionActiveRole", fields: [activeUserRoleId], references: [id], onDelete: SetNull)` pada model `Session`, serta relasi balik `activeSessions Session[] @relation("SessionActiveRole")` pada model `UserRole`.
      - Pertahankan `UserRole.divisionId String?` (sebagai *scope division* role) dan partial unique index `uq_active_user_role`.
    - Buat file migrasi Prisma SQL aman (`prisma/migrations/<timestamp>_five_roles_and_active_session_role/migration.sql`) agar data existing tidak rusak:
      1. Buat enum baru `"RoleType_v2"` dengan 5 nilai baru.
      2. Konversi kolom `"UserRole"."role"` dengan mapping eksplisit: `'SUPER_USER'::text -> 'ADMIN'`, `'ADMIN'::text -> 'ADMIN'`, `'ANGGOTA'::text -> 'ANGGOTA'`.
      3. Hapus `"RoleType"` lama dan rename `"RoleType_v2"` -> `"RoleType"`.
      4. Tambahkan kolom `"Session"."activeUserRoleId" TEXT NULL`, constraint FK `ON DELETE SET NULL`, dan index `"Session_activeUserRoleId_idx"`.
      5. Sinkronkan `"User"."role"` di DB: hanya user yang masih memiliki role aktif `ADMIN` yang bernilai `'admin'`; sisanya `'anggota'`.
    - Perbarui `prisma/seed.ts` (jika ada) untuk menggunakan role baru (`ADMIN` untuk Kabid Medinkom, contoh data `KETUA`, `KEPALA_BIDANG`, dan `PIC_MONITORING` seperti Raihan dengan 2 role: `ANGGOTA` di MSDM + `PIC_MONITORING` di Branding & Marketing).
    - Perbarui `src/lib/auth.ts`:
      - Ubah `adminRolesMap` & konfigurasi plugin `admin`: `adminRoles: ["admin"]`, `defaultRole: "anggota"` (hapus `"super_user"` dari `adminRoles` Better Auth).
      - Tambahkan `session.additionalFields.activeUserRoleId` bertipe `"string"`, `required: false`, **`input: false`** (wajib `false` agar client tidak bisa memalsukan field lewat endpoint `authClient.updateSession`).
    - Perbarui `src/types/shared.ts`:
      - `RoleType = "ANGGOTA" | "KEPALA_BIDANG" | "PIC_MONITORING" | "KETUA" | "ADMIN"`.
      - Tambahkan `activeRole: UserRoleDTO | null` pada `SessionUserDTO`.
      - Ubah `summaryRole` menjadi `"admin" | "anggota"`.
  - [ ] **Frontend & UI**:
    - Tidak ada komponen UI langsung di epic ini; pastikan tipe `SessionUserDTO` & `RoleType` terkompilasi tanpa error di TypeScript.
- **Acceptance Criteria:**
  - `npx prisma migrate deploy` / `prisma db push` & `npx prisma generate` berjalan sukses tanpa kehilangan baris `UserRole` existing (`SUPER_USER` termigrasi bersih menjadi `ADMIN`).
  - Memanggil `authClient.updateSession({ activeUserRoleId: "..." })` dari klien **ditolak** / tidak mengubah DB karena `input: false`.
  - User dengan role `KETUA` memiliki `User.role = "anggota"` di tabel `User`, sehingga tidak bisa mengakses API plugin admin Better Auth.

---

### RSW-02 - Engine Permission 5 Role, DAL `activeRole` Ketat, & `403 Forbidden` Handler
- **Aktor Terkait:** Seluruh 5 Role
- **User Story:**
  > Sebagai administrator keamanan aplikasi, saya ingin seluruh pengecekan hak akses hanya mengevaluasi 1 `activeRole` yang terverifikasi di server dan memunculkan halaman/respon 403 ketika dilanggar, sehingga mustahil terjadi eskalasi atau kebocoran hak akses antar-role maupun antar-divisi.
- **Daftar Pekerjaan:**
  - [ ] **Backend & Database**:
    - Aktifkan `experimental: { authInterrupts: true }` pada `next.config.ts` (diperlukan oleh `forbidden()` pada Next.js 16).
    - Buat `src/app/forbidden.tsx` sebagai UI halaman `HTTP 403 Forbidden` resmi bergaya GENergy (menampilkan pesan jelas sesuai role aktif saat ini, tombol kembali ke `/portal`, dan tombol ganti role `/select-role` jika user punya >= 2 role).
    - Refactor total `src/lib/permissions.ts`:
      - Hapus seluruh helper berbasis gabungan array (`isSuperUser(roles)` / hardcode `"div-msdm"` & `"div-branding"`).
      - Definisikan `ROLE_PERMISSIONS: Record<RoleType, readonly PermissionKey[]>` sebagai sumber kebenaran tunggal (*Single Source of Truth*).
      - Definisikan metadata tampilan role (`ROLE_META`: label Indonesia, deskripsi singkat kewenangan, landing route default, badge variant).
      - Sediakan pure helper berbasis `activeRole: UserRoleDTO | null`:
        - `hasActivePermission(activeRole, permission): boolean`
        - `isActiveRole(activeRole, allowedRoles: RoleType[]): boolean`
        - `getActiveScopeDivisionId(activeRole): string | null`
        - `canAccessNavTab(activeRole, tab: MainTab): boolean`
      - Perbarui `deriveSummaryRole(roles)` agar **hanya** mengembalikan `"admin"` bila ada role `ADMIN`, dan `"anggota"` untuk `KETUA`, `KEPALA_BIDANG`, `PIC_MONITORING`, dan `ANGGOTA`.
    - Perbarui `src/lib/auth-guard.ts`:
      - Di dalam `getCurrentSession()`:
        1. Ambil `activeRoles` milik user pada `activePeriod` dengan `revokedAt: null`.
        2. Baca `dbSession.activeUserRoleId`.
        3. **Resolusi `activeRole` secara ketat:**
           - Jika `activeRoles.length === 0`: `activeRole = null` (dan pastikan `Session.activeUserRoleId = null` jika sebelumnya ada nilai).
           - Jika `activeRoles.length === 1`: otomatis pilih `activeRoles[0]` sebagai `activeRole`; jika `dbSession.activeUserRoleId !== activeRoles[0].id`, sinkronkan ke DB `prisma.session.update`.
           - Jika `activeRoles.length >= 2`: cari di `activeRoles` yang cocok `id === dbSession.activeUserRoleId`. Jika ketemu -> pakai; jika tidak ketemu (belum pilih atau role baru saja dicabut admin!) -> **`activeRole = null`** (dan bersihkan `activeUserRoleId` stale di DB).
      - Sediakan fungsi guard baru (sambil memigrasikan `requireSuperUser` -> `requireAdmin` / `requireActivePermission`):
        - `requireActiveRole(opts?)`: memastikan login + `mustChangePassword` check + jika `activeRoles.length === 0` panggil `forbidden()` (403); jika `!activeRole` panggil `redirect("/select-role")`.
        - `requireActivePermission(permission, opts?)`: memanggil `requireActiveRole(opts)`, lalu cek `hasActivePermission(session.user.activeRole, permission)` -> jika `false`, **panggil `forbidden()`**!
        - `requireActivePermissionForAction(permission, opts?)`: versi untuk Server Action / Route Handler; jika belum pilih role atau tidak punya izin, lempar `ForbiddenError("Akses ditolak untuk mode role aktif Anda.")` (atau `UnauthorizedError` jika belum login).
        - `requireScopedDivision(targetDivisionId)`: memastikan `activeRole.divisionId` ada dan cocok untuk role ter-scope (`KEPALA_BIDANG`, `PIC_MONITORING`).
  - [ ] **Frontend & UI**:
    - Desain `src/app/forbidden.tsx` yang responsif (mobile & desktop), menampilkan status `403`, informasi bahwa fitur tidak tersedia pada mode role aktif, dan tautan aman ke `/portal` serta `/select-role` (bila multi-role).
- **Acceptance Criteria:**
  - Ketika `ADMIN` mencabut role `PIC_MONITORING` milik user yang sedang aktif memakainya, pada request berikutnya `activeRole` otomatis direset di server (`activeRoles.length >= 2` -> redirect ke `/select-role`; `activeRoles.length === 1` -> jatuh ke 1 role tersisa; `0` -> `403 Forbidden`).
  - Mengakses halaman atau memanggil Server Action di luar `ROLE_PERMISSIONS[activeRole.role]` selalu memicu `forbidden()` (`HTTP 403`) / `ForbiddenError`.

---

### RSW-03 - Halaman Pemilihan Role Pasca-Login (`/select-role`), `switchActiveRoleAction`, & Routing `src/proxy.ts`
- **Aktor Terkait:** User Multi-Role (contoh: Raihan dengan `ANGGOTA` + `PIC_MONITORING`)
- **User Story:**
  > Sebagai pengurus yang memiliki lebih dari satu peran, saya ingin langsung diarahkan ke halaman pemilihan role setelah login dan bisa memilih masuk sebagai Anggota atau PIC/Kabid secara eksplisit, sehingga ruang kerja dan hak akses saya terpisah dengan tegas sejak awal sesi.
- **Daftar Pekerjaan:**
  - [ ] **Backend & Database**:
    - Buat `src/features/auth/schemas/role-switch.schema.ts`:
      - `switchActiveRoleSchema = z.object({ userRoleId: z.string().trim().min(1) })`.
    - Buat `switchActiveRoleAction(rawInput)` di `src/features/auth/actions/auth.actions.ts`:
      1. Panggil `requireSessionForAction({ allowPasswordChange: false })`.
      2. Validasi payload dengan `switchActiveRoleSchema`.
      3. Verifikasi ke DB bahwa `UserRole` dengan `id = userRoleId` benar-benar milik `userId: session.user.id`, berada di `activePeriod.id`, dan `revokedAt: null`. **Jika tidak memenuhi -> return `{ ok: false, error: "Role tidak valid atau sudah dicabut." }` + jangan ubah session!**
      4. Update `prisma.session.update({ where: { id: session.sessionId, userId: session.user.id }, data: { activeUserRoleId: targetRole.id } })`.
      5. Catat `AuditLog` dengan `action: "ACTIVE_ROLE_SWITCHED"`, `entityType: "Session"`, `entityId: session.sessionId`, `metadata: { fromRoleId, toRoleId: targetRole.id, toRole: targetRole.role, toDivisionId: targetRole.divisionId }`.
      6. `revalidatePath("/", "layout")` dan return `{ ok: true, data: { redirectTo: getRoleLandingPath(targetRole.role) } }`.
    - Perbarui `src/proxy.ts`:
      - Tambahkan `"/select-role"` ke `PROTECTED_PREFIXES` dan `config.matcher`.
      - Pastikan halaman `/select-role` terlindungi oleh cookie sesi (unauthenticated -> redirect `/login?next=/select-role`).
    - Buat Server Component page `src/app/select-role/page.tsx` (di luar `(portal)` atau dengan layout bersih tanpa sidebar portal):
      - Memanggil `requireSession()`.
      - Jika `mustChangePassword === true` -> `redirect("/settings?forced=1")` dulu agar ganti password awal selesai sebelum memilih role.
      - Jika `activeRoles.length === 0` -> `forbidden()` (tampilkan halaman hubungi Admin Medinkom).
      - Jika `activeRoles.length === 1` -> `getCurrentSession()` sudah auto-set `activeRole`, langsung `redirect(getRoleLandingPath(activeRoles[0].role))`.
      - Jika `activeRoles.length >= 2` -> render `<SelectRoleView sessionUser={session.user} activePeriodLabel={...} />`.
    - Perbarui `src/app/login/page.tsx` / `redirectIfAuthenticated()` di `src/lib/auth-guard.ts`:
      - Jika sudah login & `activeRoles.length >= 2 && !activeRole` -> arahkan ke `/select-role`, bukan `/portal`.
  - [ ] **Frontend & UI**:
    - Buat fitur/komponen `src/features/auth/view/SelectRoleView.tsx` & `src/features/auth/components/RoleSelectorCard.tsx`:
      - Tampilkan identitas user singkat (Nama, NPM, Home Divisi, Periode Aktif).
      - Tampilkan daftar kartu role yang dimiliki (contoh untuk Raihan):
        - Kartu 1: **Anggota GenBI** — Scope: *MSDM* — Ringkasan akses: *Absensi mandiri event, dashboard & riwayat kehadiran pribadi*.
        - Kartu 2: **PIC Monitoring** — Scope: *Brand & Marketing* — Ringkasan akses: *Pantau kehadiran & laporan divisi target, buat Laporan Kinerja untuk Ketua*.
      - Gunakan TanStack Query `useMutation` (`useSwitchRoleMutation`) + Sonner toast (`loading` / `success` / `error`), cegah double-click saat pending.
      - Pada `onSuccess`: jalankan `queryClient.clear()` untuk menghapus cache query klien dari sesi/role sebelumnya, lalu `router.replace(data.redirectTo)` & `router.refresh()`.
    - Perbarui `src/features/auth/components/LoginForm.tsx`:
      - Setelah login berhasil, jangan memaksa hardcoded `/portal` bila multi-role — cukup `router.replace("/select-role")` atau ke endpoint resolver `/portal` (server akan otomatis mengarahkan 1-role ke `/portal` dan >=2-role ke `/select-role`). Mengarahkan ke `/portal` atau `/select-role` lewat `router.replace("/select-role")` membuat transisi 1-role vs multi-role deterministik tanpa flash halaman portal.
- **Acceptance Criteria:**
  - Raihan (2 role) login -> langsung mendarat di `/select-role`, tidak pernah melihat isi `/portal` sebelum memilih role.
  - Member biasa (1 role `ANGGOTA`) login -> langsung masuk `/portal` tanpa mampir ke formulir pilih role; jika membuka `/select-role` manual -> otomatis diarahkan ke `/portal`.
  - Mengirim `userRoleId` milik user lain atau `UserRole` yang sudah `revokedAt !== null` ke `switchActiveRoleAction` gagal ditolak server dan tercatat aman.
  - Tombol Logout tersedia di `/select-role` bila user ingin berganti akun.

---

### RSW-04 - In-Portal Role Context Switcher, Isolasi UI Total, & Feature Flags Modul Terparkir
- **Aktor Terkait:** Seluruh 5 Role
- **User Story:**
  > Sebagai pengguna multi-role, saya ingin berpindah konteks role di dalam portal secara aman melalui switcher dan hanya melihat menu/fitur milik role yang sedang aktif, sehingga saya tidak pernah bingung antara pekerjaan Anggota dengan kewenangan PIC/Kabid/Ketua.
- **Daftar Pekerjaan:**
  - [ ] **Backend & Database**:
    - Buat `src/lib/features.ts` untuk **Feature Flags** modul terparkir (sesuai keputusan user: file dipertahankan, akses dimatikan sementara):
      ```ts
      export const FEATURES = {
        TASKS_MODULE: false,
        CONTENT_MODULE: false,
        RAPOR_LEGACY_MODULE: false,
        PROKER_MODULE: true,      // Diaktifkan untuk Fase 2
        PIC_REPORT_MODULE: true,  // Diaktifkan untuk Fase 2
      } as const;
      ```
    - Perbarui `src/app/(portal)/layout.tsx`:
      - Untuk non-`mustChangePassword`, wajib panggil `requireActiveRole()` (menggantikan `requireSession` polos) sehingga layout portal hanya merender bila `activeRole` valid sudah terpilih.
      - Di `/settings` (`src/app/(portal)/settings/page.tsx`): tetap izinkan `requireSession({ allowPasswordChange: true })` agar user multi-role yang `mustChangePassword === true` bisa mengganti password dulu sebelum `/select-role`.
  - [ ] **Frontend & UI**:
    - Buat komponen `src/components/layout/RoleSwitcher.tsx`:
      - Tampilkan badge role aktif saat ini + scope divisinya (misal: `PIC • Branding & Marketing` atau `Anggota • MSDM`).
      - Jika `sessionUser.activeRoles.length >= 2`, tampilkan dropdown/popover (menggunakan shadcn `DropdownMenu` / `@base-ui/react`) untuk berpindah ke role lain milik sendiri melalui `useSwitchRoleMutation` (memanggil `switchActiveRoleAction`, lalu `queryClient.clear()` + `router.replace(redirectTo)` + `router.refresh()`).
      - Jika `activeRoles.length === 1`, tampilkan sebagai badge statis non-interaktif (tanpa dropdown).
    - Perbarui `src/components/layout/nav.data.ts`, `PortalShell.tsx`, `DesktopSidebar`, `MobileBottomNav.tsx`, dan `SidebarNavUser.tsx`:
      - Tambahkan properti `requiredPermission?: PermissionKey` dan `featureFlag?: keyof typeof FEATURES` pada item navigasi.
      - Filter seluruh menu (`PORTAL_NAV_ITEMS`, menu bottom nav mobile, dan menu dropdown user `/users` & `/audit`) **hanya** berdasarkan `hasActivePermission(sessionUser.activeRole, ...)` dan status `FEATURES`.
      - Pasang `<RoleSwitcher sessionUser={sessionUser} />` di `DesktopSidebar` dan topbar mobile agar pengguna selalu sadar sedang bekerja di mode role mana (termasuk warna aksen badge pembeda antara `ANGGOTA`, `KEPALA_BIDANG`, `PIC_MONITORING`, `KETUA`, `ADMIN`).
      - Pada `SidebarNavUser.tsx`: link `/users` dan `/audit` **hanya muncul** saat `hasActivePermission(sessionUser.activeRole, "users:manage")` / `"audit:view"` (`ADMIN` saja, bukan `KETUA`).
    - Perbarui `src/features/portal/view/PortalView.tsx` & `src/features/portal/utils/portal-commands.utils.ts`:
      - Ganti pengecekan `canMonitorMembers(sessionUser.activeRoles)` menjadi `hasActivePermission(sessionUser.activeRole, ...)` dan filter `FEATURES`.
      - **Ketat pada `?tab=` URL parameter:** Jika user mengetik manual `/portal?tab=monitoring` saat `activeRole` adalah `ANGGOTA`, atau `/portal?tab=tasks` saat `FEATURES.TASKS_MODULE === false`, **jangan merender komponen tab tersebut** dan jangan jatuh ke *fallback* diam-diam untuk route terproteksi — arahkan/tampilkan state *Forbidden* (403) untuk tab di luar hak akses `activeRole`, dan *Not Found / Segera Hadir* untuk modul terparkir.
      - Pastikan `CommandPalette` (`Ctrl+K`) hanya membangun command items dari menu & data yang diizinkan oleh `sessionUser.activeRole`.
- **Acceptance Criteria:**
  - Saat Raihan aktif sebagai `ANGGOTA (MSDM)`: menu `Monitoring & Rapor PIC`, `/users`, `/audit`, serta item `CommandPalette` PIC **tidak ada di DOM**.
  - Saat Raihan berpindah lewat `RoleSwitcher` ke `PIC_MONITORING (Branding & Marketing)`: toast konfirmasi tampil, cache query lama dibersihkan, menu `Monitoring PIC` muncul dengan scope terkunci ke `Branding & Marketing`, dan badge switcher berubah jelas.
  - Modul `tasks`, `content`, dan `rapor` legacy tidak muncul di sidebar/mobile nav/command palette selama flag `false`, namun file di `src/features/tasks`, `src/features/content`, `src/features/rapor` tetap utuh.

---

### RSW-05 - Penyesuaian Guard Halaman & Action Existing (`/users`, `/audit`, `role.actions.ts`, `user.actions.ts`) + Audit Keamanan Negatif
- **Aktor Terkait:** `ADMIN`, `KETUA`, `KEPALA_BIDANG`, `PIC_MONITORING`, `ANGGOTA`
- **User Story:**
  > Sebagai Kepala Medinkom (`ADMIN`) dan pengguna portal, saya ingin manajemen akun, assign/reassign role Ketua, dan audit log hanya dapat diakses saat mode role `ADMIN` aktif serta lolos uji coba akses negatif, sehingga sistem siap dilanjutkan ke pengembangan fitur Proker, Event, dan Laporan PIC di Fase 2.
- **Daftar Pekerjaan:**
  - [ ] **Backend & Database**:
    - Perbarui `src/app/(portal)/users/page.tsx` dan `src/app/(portal)/audit/page.tsx`:
      - Ganti `requireSuperUser()` menjadi `requireActivePermission("users:manage")` dan `requireActivePermission("audit:view")`.
      - Pastikan `ForbiddenError` / ketidaksesuaian role memicu `forbidden()` (`403`) langsung di halaman (tidak hanya mengandalkan layout).
    - Perbarui `src/features/users/actions/user.actions.ts`:
      - Ganti `requireSuperUserForAction()` -> `requireActivePermissionForAction("users:manage")`.
      - Pastikan `createUserAction` membuat `UserRole` default `ANGGOTA` dengan `divisionId = parsed.data.divisionId`.
    - Perbarui `src/features/users/schemas/user.schema.ts` & `src/features/users/actions/role.actions.ts`:
      - Ganti `requireSuperUserForAction()` -> `requireActivePermissionForAction("roles:manage")`.
      - Validasi aturan **wajib/larangan `divisionId` berdasarkan `RoleType`**:
        - `KEPALA_BIDANG` & `PIC_MONITORING`: `divisionId` **wajib non-null** dan valid ada di tabel `Division`.
        - `ANGGOTA`: `divisionId` disinkronkan ke divisi keanggotaan (non-null).
        - `KETUA` & `ADMIN`: `divisionId` dipaksa **`null`** (global scope).
      - Tambahkan pengaman khusus **Single/Reassign `KETUA` & Anti-Lockout `ADMIN`**:
        - Sebelum grant `KETUA` baru (opsi *reassign*): dalam 1 transaksi Prisma, revoke role `KETUA` aktif periode berjalan milik pemegang sebelumnya (jika ada), catat `AuditLog` (`KETUA_REASSIGNED`), lalu buat `UserRole` `KETUA` baru.
        - Tolak `revokeUserRoleAction` jika target adalah **satu-satunya `ADMIN` aktif tersisa** pada periode berjalan atau jika `ADMIN` mencoba mencabut role `ADMIN` dirinya sendiri tanpa admin pengganti.
        - Saat `grantUserRoleAction` / `revokeUserRoleAction` dijalankan, panggil `syncSummaryRole(userId, periodId)` menggunakan rule baru (`ADMIN` -> `"admin"`, lainnya -> `"anggota"`).
        - Jika role yang dicabut sedang dipakai pada `Session.activeUserRoleId` milik user target, jalankan `prisma.session.updateMany({ where: { activeUserRoleId: targetRole.id }, data: { activeUserRoleId: null } })` dalam transaksi agar invalidasi langsung berlaku di DB!
    - Siapkan stub/rute halaman terproteksi awal (atau validasi route guard) jika sudah dibuat untuk `/monitoring` (`PIC_MONITORING`), `/proker` (`KEPALA_BIDANG` / `KETUA`), masing-masing memanggil `requireActivePermission(...)` + `forbidden()`.
  - [ ] **Frontend & UI**:
    - Perbarui formulir/dialog grant role pada fitur `src/features/users` (`GrantRoleDialog` / badge role):
      - Tampilkan pilihan 5 role (`ANGGOTA`, `KEPALA_BIDANG`, `PIC_MONITORING`, `KETUA`, `ADMIN`).
      - Dropdown pilih Divisi Scope **wajib muncul & tervalidasi** untuk `KEPALA_BIDANG` dan `PIC_MONITORING`, dan **otomatis tersembunyi/dikunci Global** untuk `KETUA` dan `ADMIN`.
      - Jika memilih `KETUA` saat sudah ada `KETUA` aktif, tampilkan peringatan konfirmasi bahwa role `KETUA` pemegang sebelumnya akan otomatis digantikan (*reassign*).
    - Perbarui `RoleManagementCard` / tabel role pada `/users` dengan label & warna badge 5 role final.
- **Acceptance Criteria (Termasuk Negative Security Verification):**
  - `ADMIN` dalam mode `ANGGOTA` (jika punya 2 role) **tidak bisa** membuka `/users` atau `/audit` (`403 Forbidden`), dan baru bisa setelah switch ke mode `ADMIN`.
  - User dengan mode `KETUA`, `KEPALA_BIDANG`, `PIC_MONITORING`, atau `ANGGOTA` memanggil URL `/users`, `/audit`, atau menembak langsung `createUserAction` / `grantUserRoleAction` -> semua ditolak dengan `403 Forbidden` / `ForbiddenError`.
  - `ADMIN` melakukan *reassign* `KETUA` dari User A ke User B -> User A kehilangan akses `KETUA` (dan `Session.activeUserRoleId` miliknya jika sedang mode `KETUA` langsung ter-reset ke `null`), User B mendapat role `KETUA` pada periode aktif.
  - `npx tsc --noEmit` dan `npm run build` lulus tanpa error.

---

# 4. Dependency, Urutan Pengerjaan & Risiko

## 4.1 Urutan Eksekusi (Sequential & Aman)

1. **Langkah 1 — Fondasi Skema & Auth (`RSW-01`):**  
   Update `prisma/schema.prisma`, tulis dan jalankan migrasi SQL konversi enum `RoleType` + `Session.activeUserRoleId`, update `src/lib/auth.ts` (`activeUserRoleId` `input: false`, `adminRoles: ["admin"]`), update `src/types/shared.ts`, lalu `npx prisma generate`.
2. **Langkah 2 — Engine Otorisasi & 403 Boundary (`RSW-02`):**  
   Aktifkan `experimental.authInterrupts: true` di `next.config.ts`, buat `src/app/forbidden.tsx`, refactor `src/lib/permissions.ts` (`ROLE_PERMISSIONS` 5 role, tanpa hardcode divisi), dan upgrade `src/lib/auth-guard.ts` (`getCurrentSession` resolusi `activeRole`, `requireActiveRole`, `requireActivePermission`, `requireActivePermissionForAction`, `requireScopedDivision`).
3. **Langkah 3 — Gerbang `/select-role` & Proxy (`RSW-03`):**  
   Update `src/proxy.ts` (proteksi `/select-role`), implementasikan `switchActiveRoleAction` + validasi kepemilikan DB, bangun `src/app/select-role/page.tsx` + `SelectRoleView`, dan sesuaikan alur redirect pasca-login pada `LoginForm.tsx` & `redirectIfAuthenticated()`.
4. **Langkah 4 — Role Switcher, Isolasi UI Portal, & Feature Flags (`RSW-04`):**  
   Buat `src/lib/features.ts`, pasang `requireActiveRole()` di `src/app/(portal)/layout.tsx`, buat `RoleSwitcher`, update `PortalShell`, `DesktopSidebar`, `MobileBottomNav`, `SidebarNavUser`, dan `PortalView` (`?tab=` enforcement + `CommandPalette` filtering).
5. **Langkah 5 — Migrasi Manajemen User/Role + Verifikasi Negatif (`RSW-05`):**  
   Update `/users`, `/audit`, `user.actions.ts`, `role.actions.ts` (validasi divisi per role, reassign `KETUA`, proteksi anti-lockout `ADMIN`, reset `Session.activeUserRoleId` saat revoke), UI modal grant role 5 tipe, lalu jalankan audit keamanan negatif & build check (`npx tsc --noEmit`, `npm run build`).

## 4.2 Blokir & Dependensi

- **Prasyarat Lapisan Fondasi:** `RSW-01` wajib selesai sebelum `RSW-02` karena `auth-guard.ts` & `permissions.ts` bergantung pada tipe `RoleType` 5-nilai dan kolom `Session.activeUserRoleId`.
- **Ketergantungan Spesifikasi Lain:**
  - Komponen form baru atau rewrite form pada `/select-role` dan dialog grant role mengikuti pola **React Hook Form + Zod + TanStack Query `useMutation` + Sonner toast** sesuai [PHASE_FORMS_RHF_TANSTACK_SPEC.md](./PHASE_FORMS_RHF_TANSTACK_SPEC.md).
  - Fitur lanjutan di **Fase 2** (Event Scoped + Absensi Foto/GPS tanpa approval, Pengajuan & ACC Proker, Modul `PerformanceReport` PIC + Export Laporan) langsung menempel pada `requireActivePermission(...)` dan `requireScopedDivision(...)` yang dibangun di Fase 1B ini.

## 4.3 Potensi Risiko Teknis & Mitigasi

| Risiko Teknis | Dampak Jika Terabaikan | Strategi Mitigasi |
|---|---|---|
| **Migrasi Enum `RoleType` gagal karena data `SUPER_USER` sudah ada** | `prisma migrate` error / data `UserRole` korup di Neon PostgreSQL | Gunakan migrasi SQL eksplisit multi-langkah (`RoleType_v2` + `CASE WHEN 'SUPER_USER' THEN 'ADMIN'`) seperti dispesifikasikan pada `RSW-01`. |
| **Client memanipulasi `activeUserRoleId` atau `divisionId`** | Pengguna masuk ke role atau divisi yang bukan haknya (*privilege escalation*) | Set `input: false` pada Better Auth `session.additionalFields`; `switchActiveRoleAction` wajib query `UserRole` dengan filter `userId = session.user.id`, `revokedAt = null`, dan periode aktif; query ter-scope selalu membaca `session.user.activeRole.divisionId` dari server. |
| **Partial Rendering Next.js melewati guard di `layout.tsx`** | Halaman anak atau `?tab=` tetap terbuka lewat soft navigation / direct URL | Jangan hanya bergantung pada `(portal)/layout.tsx`; pasang `requireActivePermission` di **setiap `page.tsx`**, di resolusi `?tab=` `PortalView`, dan `requireActivePermissionForAction` di **setiap Server Action**. |
| **Stale client cache lintas role setelah pindah role** | Data PIC Branding masih tampil sekilas di memori klien setelah switch ke `ANGGOTA MSDM` | Wajib panggil `queryClient.clear()` + `router.replace(...)` + `router.refresh()` saat mutasi `switchActiveRoleAction` sukses, serta sertakan `activeRole.id` sebagai prefix `queryKey` TanStack Query di semua fitur mendatang. |
| **Role aktif dicabut Admin di tengah sesi user** | User tetap memiliki kewenangan role yang sudah dicabut sampai logout | `getCurrentSession()` memvalidasi `Session.activeUserRoleId` terhadap `activeRoles` (`revokedAt: null`) di setiap request **dan** `revokeUserRoleAction` langsung membersihkan `Session.activeUserRoleId = null` di DB. |
| **`KETUA` terbawa izin Admin Better Auth** | Ketua bisa membuat akun atau mereset password user via API internal | `deriveSummaryRole` memetakan **hanya `RoleType.ADMIN`** ke `"admin"`, sedangkan `KETUA` dipetakan ke `"anggota"`. |

---

## Referensi Terverifikasi
- **Next.js App Router Authentication & Authorization (`forbidden()`, `experimental.authInterrupts`, Partial Rendering & DAL checks):**
  - https://nextjs.org/docs/app/guides/authentication
  - https://github.com/vercel/next.js/blob/canary/docs/01-app/03-api-reference/04-functions/forbidden.mdx
  - https://github.com/vercel/next.js/blob/canary/docs/01-app/03-api-reference/03-file-conventions/forbidden.mdx
- **Better Auth Session Management & `additionalFields` (`input: false`):**
  - https://github.com/better-auth/better-auth/blob/v1.7.15/docs/content/docs/concepts/database.mdx
  - https://github.com/better-auth/better-auth/blob/v1.7.15/docs/content/docs/concepts/session-management.mdx
- **Dokumen & Kode Internal Proyek:**
  - [PRD_V2.md](../PRD_V2.md)
  - [prisma/schema.prisma](../../prisma/schema.prisma)
  - [src/lib/auth.ts](../../src/lib/auth.ts)
  - [src/lib/auth-guard.ts](../../src/lib/auth-guard.ts)
  - [src/lib/permissions.ts](../../src/lib/permissions.ts)
  - [src/proxy.ts](../../src/proxy.ts)
