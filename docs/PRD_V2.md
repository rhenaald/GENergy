# Product Requirements Document (PRD v2.0) — GENergy

| Field | Detail |
|---|---|
| **Produk** | GENergy — Portal Internal & Manajemen Keaktifan GenBI Komisariat Universitas Siliwangi |
| **Versi Dokumen** | `v2.0.0` *(revisi role, workflow Proker, absensi tanpa approval, & **Active Role Context Switching**)* |
| **Dokumen Referensi Utama** | [PRD.md](file:///D:/Developer/GENergy/docs/PRD.md) (`v1.1.0` — tetap disimpan sebagai referensi baseline) · [STRUCTURE_GUIDELINE.md](file:///D:/Developer/GENergy/docs/STRUCTURE_GUIDELINE.md) · [COLOR_PALETTE_SHADCN.md](file:///D:/Developer/GENergy/docs/COLOR_PALETTE_SHADCN.md) |
| **Spec Terkait** | [PHASE_1_AUTH_SPEC.md](file:///D:/Developer/GENergy/docs/specs/PHASE_1_AUTH_SPEC.md) · [PHASE_FORMS_RHF_TANSTACK_SPEC.md](file:///D:/Developer/GENergy/docs/specs/PHASE_FORMS_RHF_TANSTACK_SPEC.md) |
| **Tanggal** | 2 Januari 2027 |
| **Framework & UI** | Next.js `16.5.3` (`src/proxy.ts`, Turbopack), React `19.3.1`, TypeScript `5`, Tailwind CSS `4.3.3`, **shadcn/ui (`base-mira` + palet `oklch()` GENergy)** |
| **Form & State** | **React Hook Form + Zod (`^4.6.7`) + TanStack Query v5 (`useMutation`) + Sonner Toast** |
| **Autentikasi & RBAC** | **Better Auth** (`username` NPM + password, `admin`, `nextCookies`) + **Scoped Multi-Role (`UserRole`)** + **Active Role Context Switcher (`/select-role` & `Session.activeUserRoleId`)** |
| **Database & Storage** | **Neon PostgreSQL** (`DATABASE_URL` pooled + `DATABASE_URL_UNPOOLED` direct) + **Prisma ORM v7** (`@prisma/adapter-neon@7`, `prisma.config.ts`) + **Cloudflare R2** |
| **Deployment** | **Vercel** (Next.js 16 app) + **Neon Cloud** (PostgreSQL) |

---

## Ringkasan Delta: [PRD.md](file:///D:/Developer/GENergy/docs/PRD.md) (`v1.1.0`) → `PRD_V2.md` (`v2.0.0`)

Seluruh konteks organisasi, audit baseline (`44.73/100`), benchmark industri, arsitektur folder *feature-based*, dan proyeksi migrasi dari [PRD.md](file:///D:/Developer/GENergy/docs/PRD.md) **tetap berlaku**. Dokumen ini memperbarui keputusan produk dan menambahkan **mekanisme *role switching* berbasis sesi server**:

| Aspek | [PRD.md](file:///D:/Developer/GENergy/docs/PRD.md) (`v1.1.0`) | **`PRD_V2.md` (`v2.0.0`)** |
|---|---|---|
| **Model Role** | `3` role teknis (`super_user`, `admin`, `anggota`) dengan scope divisi hardcoded (`div-medinkom`, `div-msdm`) | **`5` role teknis eksplisit** di `UserRole`: `ANGGOTA`, `KEPALA_BIDANG`, `PIC_MONITORING`, `KETUA`, `ADMIN` (tanpa hardcode nama divisi) |
| **Scope Divisi** | 1 kolom `User.divisionId` | Pisah **`User.divisionId` (Home Division)** vs **`UserRole.scopeDivisionId` (Target Scope)** — mendukung PIC MSDM memonitoring bidang lain |
| **Role Switching** | Dropdown *Role Switcher* demo (celah keamanan, akan dihapus) | **Production-grade Active Role Context Switcher (`/select-role`)**: disimpan server-side di **`Session.activeUserRoleId`**, divalidasi ulang di DAL; user 1-role di-skip otomatis |
| **Program Kerja (Proker)** | Belum ada | **Alur baru:** `KEPALA_BIDANG` ajukan Proker → **`KETUA` ACC/Revisi/Tolak** → konversi jadi `1+` `Event` skala seluruh anggota (`sourceProkerId`) |
| **Pengelolaan `KETUA`** | Bagian dari `super_user` | Jabatan **`KETUA`** dapat di-*reassign* secara atomik oleh **`ADMIN`** (Kabid Medinkom) + Audit Log & revokasi sesi `KETUA` lama |
| **Absensi Event** | Wajib approval manual (`pending` → `approved`/`rejected`) | **Tanpa approval manual** (langsung tercatat saat `attendanceOpen === true`); opsi **upload foto (R2)** &/atau **GPS (Haversine)** sebagai *trust indicator* |
| **PIC Monitoring** | `admin` `div-msdm` melihat seluruh divisi | **`PIC_MONITORING`** (1 anggota MSDM ↔ **1 bidang target**): *read-only*, **unduh laporan** CSV/Excel/PDF, & **kirim `PerformanceReport`** untuk dibaca `KETUA` |
| **Modul Tugas, Team Konten & Rapor** | Masuk scope inti v1.0 | **File dipertahankan di repo**, diparkir di v1.0 melalui **Feature Flags** (`src/lib/features.ts`) |
| **Database & Form Stack** | Postgres TBD, form belum terkunci | **Neon PostgreSQL + Prisma v7** (`@prisma/adapter-neon@7`) & **RHF + Zod v4 + TanStack Query + Sonner** |

---

## 1. Executive Summary

- **Problem Statement:** Selain temuan baseline di [PRD.md](file:///D:/Developer/GENergy/docs/PRD.md) (auth simulasi `localStorage`, *Role Switcher* tidak aman, tidak ada DB/storage, dan `16` form manual `useState`), struktur peran di `v1.1.0` belum mencerminkan alur organisasi nyata GenBI Unsil — khususnya **rangkap jabatan + kebutuhan memisahkan tampilan antar role saat login** (mis. anggota MSDM sekaligus PIC Brand & Marketing), alur **pengajuan Program Kerja → ACC Ketua → Event**, **absensi tanpa beban approval manual**, dan **Laporan Kinerja dari PIC ke Ketua**.
- **Proposed Solution:** Membangun GENergy berbasis **Next.js 16 + Better Auth + Neon PostgreSQL (Prisma v7) + Cloudflare R2** dengan **Permission-Based Scoped RBAC (`UserRole`)**, **Active Role Context Switcher (`/select-role` + `Session.activeUserRoleId`)**, alur **Proker → ACC `KETUA` → Event**, **absensi instan (foto &/atau GPS)**, **Monitoring & `PerformanceReport` PIC**, serta mempertahankan modul Tugas/Konten/Rapor di balik *feature flag*.
- **Success Criteria (90 Hari Pasca Rilis v2.0 / MVP Operasional):**
  1. Skor kesiapan produksi naik dari **`44.73 / 100`** menjadi **`>= 85 / 100`** (`0` error TS/ESLint, `>= 70%` cakupan test auth/RBAC/switching).
  2. **`0`** celah *auth bypass*, *privilege escalation*, atau *spoofing* `activeUserRoleId` pada pengujian *negative-path* langsung ke Server Action/DAL.
  3. **`100%`** pengguna multi-role (mis. `ANGGOTA` + `PIC_MONITORING`) dapat memilih & mengganti konteks role tanpa logout, dengan menu & data terisolasi tepat sesuai role aktif.
  4. **`100%`** absensi tercatat tanpa duplikasi (`@@unique([eventId, userId])`) lengkap dengan metadata `checkInMethod` & *trust indicator* GPS/foto.
  5. **`100%`** reassignment jabatan `KETUA` berjalan dalam 1 transaksi atomik, mencabut sesi lama, dan tercatat pada `AuditLog` append-only.

---

## 2. Latar Belakang, Masalah & Hasil Riset

Seluruh konteks GenBI Komisariat Universitas Siliwangi, audit baseline (`a973f69`, `18` file kode, `44.73/100`), serta benchmark aplikasi serupa (**CampusGroups**, **Anthology Engage**, **Faryen/ClickUp**, **run.events**, **W3C Geolocation**, dan **OWASP Next.js Security**) merujuk penuh ke [PRD.md Section 2](file:///D:/Developer/GENergy/docs/PRD.md#L33-L64).

**Tambahan referensi untuk keputusan `v2.0.0`:**
- **Active Role Context Switching (Stackra ADR-0273 & WorkOS):** Pada aplikasi multi-role, pilihan role aktif disimpan di sisi server (pada `Session`), hanya mengatur **konteks tampilan & fokus kerja**, **tidak pernah** memberi izin yang tidak dimiliki di database, dan selalu divalidasi ulang di backend.
- **Separation of Duties & Least Privilege (OWASP & NIST SP 800-53):** Pemisahan logis antara `ADMIN` (operasional akun & event global/BI), `KETUA` (approval Proker & pembaca Laporan Kinerja), `KEPALA_BIDANG`, `PIC_MONITORING`, dan `ANGGOTA`.
- **CSV Formula Injection (OWASP WSTG):** Setiap sel ekspor CSV/Excel dari `PIC_MONITORING` yang diawali `=`, `+`, `-`, `@`, `\t`, atau `\r` wajib disanitasi sebelum diunduh.

---

## 3. Tujuan Produk, 5 Role Final, Feature Flags & Non-Goals

### 3.1 Tujuan Produk
1. **Kejelasan & Fokus Akses (*Active Role Switching*):** Pengguna dengan `>= 2` jabatan memiliki ruang kerja yang terpisah jelas antara mode *Anggota* dan mode *PIC / Kepala Bidang / Ketua / Admin*, tanpa perlu logout untuk berpindah.
2. **Keamanan & Fleksibilitas Periode:** Mengakhiri ketergantungan pada *hardcode* nama divisi; seluruh assignment peran & pergantian `KETUA` dikelola via `UserRole` + *soft-revoke* (`revokedAt`).
3. **Operasional Ringkas:** Menghilangkan bottleneck approval absensi manual, sambil menjaga akuntabilitas lewat foto bukti R2 dan *trust indicator* GPS.
4. **Visibilitas Kinerja Berjenjang:** Menghubungkan `KEPALA_BIDANG` → `KETUA` (via `ProgramKerja`) dan `PIC_MONITORING` → `KETUA` (via `PerformanceReport`).

### 3.2 Lima Role Final & Pemisahan *Home Division* vs *Scope Division*

- **`User.divisionId` (*Home Division*):** Divisi asal tempat user terdaftar sebagai anggota (menentukan absensi & daftar anggota bidang).
- **`UserRole.scopeDivisionId` (*Target Scope*):** Bidang mana yang menjadi **wilayah wewenang/monitoring** role tersebut (`NULL` = global).

| # | Role (`RoleCode`) | `scopeDivisionId` | Permission & Tanggung Jawab Inti |
|---|---|---|---|
| 1 | **`ANGGOTA`** | Home division | Melihat event (`bi`/`genbi` + divisinya) dan **mengisi absen** (tanpa approval; opsi foto &/atau GPS) |
| 2 | **`KEPALA_BIDANG`** | Bidang sendiri | Melihat anggota bidangnya, membuat event skala bidangnya (`category: "bidang"`), dan **mengajukan Program Kerja (Proker)** |
| 3 | **`PIC_MONITORING`** | **1 bidang target** *(mis. `div-branding`)* | **Read-only** data & statistik kinerja 1 bidang tersebut, **unduh laporan** (CSV/Excel/PDF), dan **buat/kirim `PerformanceReport`** ke `KETUA` |
| 4 | **`KETUA`** | `NULL` *(global)* | **Review & ACC / Revisi / Tolak Proker** → konversi jadi `1+` `Event` skala seluruh anggota (`genbi`), serta **membaca seluruh `PerformanceReport` dari PIC** |
| 5 | **`ADMIN`** *(saat ini Kabid Medinkom)* | `NULL` *(global)* | Kelola akun (tambah/nonaktif/reset password/import CSV), **assign/revoke `UserRole` termasuk reassign `KETUA`**, buat event skala `genbi` & `bi`, dan baca `AuditLog` |

### 3.3 Contoh Nyata Skenario Raihan (Multi-Role + Role Switching)

| `User.divisionId` (Home) | Baris `UserRole` Aktif | `scopeDivisionId` | Tampilan saat dipilih di `/select-role` |
|---|---|---|---|
| `div-msdm` | `ANGGOTA` | `div-msdm` | Portal mode **Anggota MSDM**: jadwal event, isi absen, riwayat kehadiran pribadi |
| `div-msdm` | `PIC_MONITORING` | **`div-branding`** | Portal mode **PIC Brand & Marketing**: statistik kehadiran & keaktifan *Brand & Marketing*, ekspor CSV/Excel/PDF, & form `PerformanceReport` |

### 3.4 Status Modul Eksisting (Diparkir via Feature Flags)
Seluruh file modul eksisting **tetap dipertahankan di repo** (tidak dihapus) dan dikendalikan oleh `src/lib/features.ts`:

```ts
export const FEATURES = {
  ENABLE_TASKS: process.env.NEXT_PUBLIC_ENABLE_TASKS === "true",     // default false di v1.0
  ENABLE_CONTENT: process.env.NEXT_PUBLIC_ENABLE_CONTENT === "true", // default false di v1.0
  ENABLE_RAPOR: process.env.NEXT_PUBLIC_ENABLE_RAPOR === "true",     // default false di v1.0
} as const;
```
Saat `false`: menu disembunyikan dari Sidebar/BottomNav/⌘K dan route menampilkan halaman *"Modul belum diaktifkan"*.

### 3.5 Non-Goals (v1.0)
- **Tidak** membangun aplikasi native mobile atau *face recognition*/biometrik.
- **Tidak** menyediakan alur approval/reject manual pada absensi anggota.
- **Tidak** membangun UI *dynamic permission builder* (pemetaan `Role → Permission[]` cukup didefinisikan di `src/lib/permissions.ts`).
- **Tidak** mendukung multi-komisariat di luar Universitas Siliwangi.

---

## 4. Arsitektur & Alur Sistem

### 4.1 Arsitektur Produksi (v2.0)

```mermaid
flowchart LR
    Client["Browser / Mobile Web (RHF + Zod v4 + TanStack Query + Sonner)"] --> Proxy["Next.js 16 proxy.ts (Optimistic Redirect)"]
    Proxy --> App["Next.js 16 App Router (RSC, Server Actions, Route Handlers)"]
    App --> Auth["Better Auth (/api/auth/[...all], username + admin + nextCookies)"]
    App --> DAL["Server-Only DAL (auth-guard.ts + activeUserRoleId + permissions.ts)"]
    Auth --> Prisma["Prisma ORM v7 (@prisma/adapter-neon@7)"]
    DAL --> Prisma
    Prisma --> Neon[("Neon PostgreSQL (Pooled Runtime / Direct CLI)")]
    App --> UploadAPI["Upload API (/api/uploads/presign, complete, view)"]
    UploadAPI --> R2[("Cloudflare R2 (Private Bucket)")]
    Client -- "Direct PUT (Presigned URL)" --> R2
    Cron["Vercel Cron (v1.1)"] --> Notif["Notification Service (Email / WhatsApp)"]
    Notif --> DAL
```

### 4.2 Alur Login, `/select-role` & *Active Role Context Switching*

```mermaid
sequenceDiagram
    actor User as Raihan (Multi-Role)
    participant Login as /login (3D ID Card)
    participant Auth as Better Auth (/api/auth/sign-in/username)
    participant Select as /select-role
    participant Action as switchActiveRoleAction
    participant DB as Neon PostgreSQL (Session, UserRole)
    participant DAL as Server-Only DAL

    User->>Login: Input NPM + Password
    Login->>Auth: POST { username: npm, password }
    Auth->>DB: Verifikasi hash password & isActive === true
    Auth->>DB: INSERT Session (activeUserRoleId: null)
    Auth-->>Login: Set HttpOnly Secure Cookie

    Login->>DAL: Cek jumlah UserRole aktif (revokedAt IS NULL, period aktif)
    alt Hanya 1 role aktif (mayoritas anggota)
        DAL->>DB: UPDATE Session.activeUserRoleId = singleRole.id
        DAL-->>User: Redirect langsung ke /portal
    else >= 2 role aktif (contoh: Raihan)
        DAL-->>User: Redirect ke /select-role
        Select-->>User: Kartu pilihan: "Anggota (MSDM)" | "PIC (Brand & Marketing)"
        User->>Select: Pilih "PIC (Brand & Marketing)"
        Select->>Action: switchActiveRoleAction({ userRoleId })
        Action->>DB: Validasi: userId === session.user.id AND revokedAt IS NULL AND period aktif
        alt Valid
            Action->>DB: UPDATE Session.activeUserRoleId = picRole.id
            Action-->>User: Redirect ke /monitoring (menu & data khusus PIC B&M)
        else Role sudah dicabut / bukan miliknya
            Action-->>User: 403 Forbidden + toast.error
        end
    end
```

### 4.3 Alur Program Kerja (`KEPALA_BIDANG` → `KETUA` → `Event`)

```mermaid
flowchart LR
    A["draft (KEPALA_BIDANG)"] -->|"Submit Proker"| B["submitted"]
    B -->|"KETUA: Minta Revisi (wajib catatan)"| C["revision"]
    C -->|"Submit Revisi"| B
    B -->|"KETUA: Tolak (wajib alasan)"| D["rejected"]
    B -->|"KETUA: ACC"| E["approved"]
    E -->|"Konversi ke 1+ Event (genbi)"| F["Event (sourceProkerId = proker.id)"]
```

### 4.4 Alur Absensi Tanpa Approval (Opsi Foto &/atau GPS)

```mermaid
sequenceDiagram
    actor Anggota as Anggota GenBI
    participant UI as AttendanceModal (RHF + TanStack Query)
    participant Upload as /api/uploads/presign -> R2
    participant Action as submitAttendanceAction
    participant Geo as Server Haversine Validator
    participant DB as Neon PostgreSQL

    Anggota->>UI: Pilih hadir/izin/sakit (+ opsional foto dan/atau klik "Ambil Lokasi GPS")
    opt Jika melampirkan foto bukti
        UI->>Upload: Request presigned PUT -> direct PUT ke R2
        Upload-->>UI: proofFileKey (verified)
    end
    opt Jika mengaktifkan GPS (consent notice tampil)
        UI->>UI: navigator.geolocation.getCurrentPosition(highAccuracy: true)
    end
    UI->>Action: Submit payload + idempotencyKey
    Action->>DB: Cek event.attendanceOpen === true & belum ada (eventId, userId)
    opt Jika koordinat dikirim
        Action->>Geo: Hitung jarak Haversine (buffer +10 m, cek accuracy <= 75 m)
        Geo-->>Action: geoDistanceM, geoAccuracyM, geoCheckStatus
    end
    Action->>DB: INSERT Attendance (langsung tercatat, TANPA antrean approval)
    Action-->>UI: 200 OK + toast.success (beserta info status lokasi bila GPS aktif)
```

---

## 5. Skema Data / ERD (`v2.0.0`)

```mermaid
erDiagram
    DIVISION ||--o{ USER : "home_division"
    DIVISION ||--o{ USER_ROLE : "scope_division"
    DIVISION ||--o{ PROGRAM_KERJA : "mengajukan"
    DIVISION ||--o{ EVENT : "cakupan_bidang"
    DIVISION ||--o{ PERFORMANCE_REPORT : "bidang_dilaporkan"

    PERIOD ||--o{ USER_ROLE : "berlaku"
    PERIOD ||--o{ PROGRAM_KERJA : "menaungi"
    PERIOD ||--o{ EVENT : "menaungi"
    PERIOD ||--o{ PERFORMANCE_REPORT : "periode_laporan"

    USER ||--o{ SESSION : "punya"
    USER ||--o{ ACCOUNT : "punya"
    USER ||--o{ USER_ROLE : "memiliki_role"
    USER_ROLE ||--o{ SESSION : "active_context"
    USER ||--o{ ATTENDANCE : "mengirim"
    USER ||--o{ PERFORMANCE_REPORT : "membuat_sebagai_pic"
    USER ||--o{ AUDIT_LOG : "aktor"

    PROGRAM_KERJA ||--o{ EVENT : "dikonversi_menjadi"
    EVENT ||--o{ ATTENDANCE : "menerima"

    USER {
        string id PK
        string username UK "NPM ter-normalisasi (Better Auth)"
        string displayUsername
        string email UK
        string name
        string role "Ringkasan Better Auth (admin|user)"
        string divisionId FK "Home Division"
        string prodi
        boolean isActive
        boolean mustChangePassword
        datetime createdAt
    }
    SESSION {
        string id PK
        string userId FK
        string token UK
        string activeUserRoleId FK "nullable -> konteks role aktif saat ini"
        datetime expiresAt
        string ipAddress
        string userAgent
    }
    ACCOUNT {
        string id PK
        string userId FK
        string providerId "credential"
        string accountId
        string password "Hash Better Auth"
    }
    DIVISION {
        string id PK
        string code UK "BPH | SOSLINGMAS | PEND | EKRAF | BRANDING | MSDM | MEDINKOM"
        string name
    }
    PERIOD {
        string id PK
        string label UK "mis. 2026/2027"
        datetime startDate
        datetime endDate
        boolean isActive
    }
    USER_ROLE {
        string id PK
        string userId FK
        string role "ANGGOTA | KEPALA_BIDANG | PIC_MONITORING | KETUA | ADMIN"
        string scopeDivisionId FK "nullable (global untuk KETUA & ADMIN)"
        string periodId FK
        string grantedById FK
        datetime grantedAt
        datetime revokedAt "nullable = aktif (soft-revoke)"
        string revokedById FK
    }
    PROGRAM_KERJA {
        string id PK
        string periodId FK
        string divisionId FK
        string title
        text description
        datetime plannedDate
        string plannedLocation
        string status "draft | submitted | revision | rejected | approved"
        text reviewNote "wajib saat revision/rejected"
        string reviewedById FK "KETUA"
        datetime reviewedAt
        string createdById FK "KEPALA_BIDANG"
    }
    EVENT {
        string id PK
        string periodId FK
        string divisionId FK "nullable untuk genbi/bi"
        string sourceProkerId FK "nullable -> relasi dari ProgramKerja"
        string category "bidang | genbi | bi"
        string title
        text description
        datetime eventDate
        string location
        boolean attendanceOpen
        float latitude "opsional GPS"
        float longitude "opsional GPS"
        int geofenceRadiusM "default 100"
        boolean geofenceEnabled "default false"
        string createdById FK
    }
    ATTENDANCE {
        string id PK
        string eventId FK
        string userId FK
        string idempotencyKey UK
        string status "hadir | izin | sakit"
        string checkInMethod "photo | gps | photo_and_gps | manual"
        text notes
        string proofFileKey "nullable R2 object key"
        string proofFileName
        float geoDistanceM "nullable trust indicator"
        float geoAccuracyM "nullable trust indicator"
        string geoCheckStatus "skipped | inside | outside | low_accuracy"
        datetime submittedAt
    }
    PERFORMANCE_REPORT {
        string id PK
        string periodId FK
        string divisionId FK
        string picUserId FK
        string title
        text summary
        json metricsSnapshot "ringkasan statistik saat dikirim"
        string attachmentKey "nullable R2 object key (PDF/XLSX)"
        string status "draft | submitted | read"
        datetime submittedAt
        datetime readByKetuaAt
        string readByKetuaId FK
    }
    UPLOAD_OBJECT {
        string id PK
        string key UK
        string ownerId FK
        string entityType "attendance | report | proker | parked_module"
        string mimeType
        int sizeBytes
        string status "pending | verified | deleted"
        datetime createdAt
    }
    AUDIT_LOG {
        string id PK
        string actorId FK
        string activeUserRoleId "konteks role saat aksi dilakukan"
        string action "ROLE_GRANTED | ROLE_REVOKED | KETUA_REASSIGNED | PROKER_APPROVED | REPORT_SUBMITTED | dll"
        string entityType
        string entityId
        json metadata
        datetime createdAt
    }
```

> **Constraint PostgreSQL Wajib:**
> - **Partial Unique Index `uq_active_user_role`:** `ON "UserRole" ("userId", "role", COALESCE("scopeDivisionId", '__GLOBAL__'), "periodId") WHERE "revokedAt" IS NULL`.
> - **`@@unique([eventId, userId])`** pada `ATTENDANCE` (cegah duplikasi absen).
> - *Entitas modul diparkir (`Task`, `TaskSubmission`, `ContentProject`, `ContentRevision`, `ActivityRecord`, `PointLedger`)* tetap dipertahankan desainnya di [PRD.md Section 5](file:///D:/Developer/GENergy/docs/PRD.md#L182-L413) untuk diaktifkan saat feature flag menyala.

---

## 6. Struktur Folder Feature-Based (Delta Tambahan)

Struktur folder dasar, konvensi penamaan, dan ESLint *import boundary* mengacu penuh ke [PRD.md Section 6](file:///D:/Developer/GENergy/docs/PRD.md#L417-L671) dan [STRUCTURE_GUIDELINE.md](file:///D:/Developer/GENergy/docs/STRUCTURE_GUIDELINE.md). Penambahan khusus `v2.0.0`:

```text
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── select-role/page.tsx            # [BARU] Halaman pilih role untuk user >= 2 role aktif
│   └── (portal)/
│       ├── proker/page.tsx                 # [BARU] Pengajuan (KABID) & ACC/Konversi Event (KETUA)
│       ├── reports/page.tsx                # [BARU] PerformanceReport PIC (kirim) & KETUA (baca)
│       ├── users/page.tsx                  # Kelola akun, reassign KETUA, assign PIC/KABID
│       └── audit/page.tsx                  # Audit Log (ADMIN)
├── features/
│   ├── auth/                               # + RoleSelectorView, RoleSwitcher (Sidebar/Drawer), switchActiveRoleAction
│   ├── proker/                             # [BARU] components/, actions/, queries/, schemas/, index.ts, server.ts
│   ├── reports/                            # [BARU] components/, actions/, queries/, schemas/, index.ts, server.ts
│   ├── events/                             # + AttendanceModal (foto R2 + opsi GPS Haversine, tanpa approval)
│   ├── monitoring/                         # Scoped 1 bidang untuk PIC_MONITORING + export CSV/Excel/PDF
│   └── {tasks,content,rapor}/              # DIPERTAHANKAN (tersembunyi jika feature flag false)
└── lib/
    ├── features.ts                         # [BARU] Feature flags ENABLE_TASKS/CONTENT/RAPOR
    ├── permissions.ts                      # Diperbarui ke 5 RoleCode + scopeDivisionId + activeRole
    ├── query-client.ts & query-keys.ts     # TanStack Query v5 App Router setup
    ├── action-result.ts                    # unwrapActionResult untuk useMutation + Sonner toast
    └── haversine.ts                        # Perhitungan jarak GPS server-side
```

---

## 7. Fase Pengembangan & Requirement Fungsional / Non-Fungsional

### Fase 0 — Setup, Stabilitas, Feature Flags & Form Foundation
- **Fungsional:** Selaraskan palet shadcn/ui `oklch()` *(selesai)*, pasang `react-hook-form`, `@hookform/resolvers`, `@tanstack/react-query`, `sonner` (`QueryProvider` + `<Toaster />`), buat `src/lib/features.ts`, perbaiki sisa `2` error ESLint (`skiper.tsx`, `GenbiContext.tsx`), dan kunci **Neon DB + Prisma v7** (`@prisma/adapter-neon@7`, `prisma.config.ts`).
- **NFR:** `tsc --noEmit`, `npm run lint`, dan `npm run build` lulus di CI (`exit code 0`).

### Fase 1 — Autentikasi, 5-Role Scoped RBAC & **Active Role Switcher (`/select-role`)**
- **Fungsional:**
  - `F1-01`: Better Auth (`username` NPM + password, `disableSignUp: true`, `nextCookies` terakhir) + Neon DB.
  - `F1-02`: `Session.activeUserRoleId` + halaman **`/select-role`** (hanya tampil bagi user dengan `>= 2` `UserRole` aktif; user 1-role langsung ke `/portal`).
  - `F1-03`: Komponen **Role Switcher** di `DesktopSidebar` & `MobileMoreDrawer` agar user bisa berpindah konteks kapan saja tanpa logout; menu navigasi menyesuaikan `activeRole`.
  - `F1-04`: `ADMIN` dapat membuat/menonaktifkan akun, import CSV, reset password, assign/revoke `UserRole` (termasuk `PIC_MONITORING` dengan `scopeDivisionId`), dan **reassign `KETUA`** dalam 1 `prisma.$transaction` (revoke lama + grant baru + `revokeUserSessions` + `AuditLog`).
  - `F1-05`: Rewrite form wave 1 (`LoginForm`, `ChangePasswordForm`, `CreateUser`, `ImportCsv`, `ManageRoles`, `ResetPassword`) ke **RHF + Zod v4 + TanStack Query + Sonner Toast**.
- **NFR:**
  - `NFR1-01`: `activeUserRoleId` **wajib** divalidasi ulang di server-only DAL terhadap `userId`, `periodId`, dan `revokedAt IS NULL`. Bila dicabut saat sesi masih hidup, request berikutnya ditolak (`403`) dan diarahkan ke `/select-role` atau role aktif tersisa.
  - `NFR1-02`: Wajib ada minimal `1` `KETUA` aktif di sistem.

### Fase 2 — Cloudflare R2 Storage, Event & Absensi Tanpa Approval (Foto & GPS)
- **Fungsional:**
  - `F2-01`: Two-step **Cloudflare R2 presigned upload** (`/api/uploads/presign`, `/api/uploads/complete`, `/api/uploads/view/[id]`).
  - `F2-02`: **Event CRUD** — `KEPALA_BIDANG` hanya untuk `category: "bidang"` pada `scopeDivisionId`-nya; `ADMIN` untuk `genbi` & `bi`.
  - `F2-03`: **Absensi Tanpa Approval** — `ANGGOTA` langsung tercatat saat `attendanceOpen === true` (`@@unique([eventId, userId])`), dengan opsi **upload foto bukti** (R2) dan/atau **GPS** (*consent notice*, `coords.accuracy <= 75 m`, rumus **Haversine server-side** + buffer `+10 m`).
  - `F2-04`: Rewrite `CreateEventModal` & `AttendanceModal` ke RHF + Zod v4 + TanStack Query + Sonner.
- **NFR:** Koordinat mentah tidak dicatat di analytics/log publik; retensi koordinat mentah `<= 30 hari` (selaras W3C Geolocation & UU PDP No. 27/2022).

### Fase 3 — Program Kerja (`KEPALA_BIDANG` → ACC `KETUA` → Konversi Event)
- **Fungsional:**
  - `F3-01`: `KEPALA_BIDANG` membuat & mengajukan `ProgramKerja` (`draft` → `submitted`).
  - `F3-02`: `KETUA` meninjau semua Proker masuk: **ACC (`approved`)**, **Minta Revisi (`revision`)**, atau **Tolak (`rejected`)** — catatan wajib saat `revision`/`rejected`.
  - `F3-03`: Proker berstatus `approved` dapat **dikonversi menjadi `1` atau lebih `Event` skala `genbi`** (relasi `Event.sourceProkerId = proker.id`).
- **NFR:** Konversi Proker → Event bersifat idempoten terhadap aksi double-click & tercatat di `AuditLog`.

### Fase 4 — PIC Monitoring, Export Laporan & `PerformanceReport`
- **Fungsional:**
  - `F4-01`: Dashboard `PIC_MONITORING` hanya menampilkan statistik, daftar kehadiran, & *trust indicator* anomali (`outside`/`low_accuracy`) untuk **1 bidang** sesuai `scopeDivisionId`-nya (*read-only*).
  - `F4-02`: **Export Laporan** CSV/Excel/PDF untuk bidang tersebut (dengan sanitasi OWASP *CSV formula injection*).
  - `F4-03`: **Form `PerformanceReport`** (RHF + Zod + lampiran opsional R2) dikirim oleh `PIC_MONITORING` → muncul di inbox **`KETUA`** (bisa ditandai `read`).
  - `F4-04`: `KETUA` & `ADMIN` dapat melihat ringkasan lintas bidang; `KETUA` membaca semua `PerformanceReport`.

### Fase 5 — QA, Security Tests & Hardening v1.0
- Automated tests: unit (`permissions.ts`, `haversine.ts`, CSV sanitizer), integration *negative-path* DAL (`401`/`403` lintas role, *spoofed `activeUserRoleId`*, reassign `KETUA` atomik), dan E2E alur Raihan `/select-role`.

### Fase 6 (v1.1 / Future) — Notifikasi Otomatis & Reaktivasi Modul Diparkir
- Email/WhatsApp reminder (status Proker, reassign `KETUA`, `PerformanceReport` baru) via Vercel Cron + `NOTIFICATION_LOG`.
- Reaktivasi bertahap modul `Tugas`, `Team Konten`, dan `Rapor` cukup dengan mengaktifkan flag di `src/lib/features.ts` saat siap digunakan.

---

## 8. User Stories & Acceptance Criteria

- **US-1 (Raihan — Active Role Switching):** Sebagai *anggota MSDM yang merangkap PIC Brand & Marketing*, saya ingin memilih role aktif saat login dan berpindah role kapan saja di dalam portal, agar menu dan data yang saya lihat terpisah jelas.
  - **AC:** Login Raihan mengarahkan ke `/select-role` dengan 2 kartu (`Anggota — MSDM` & `PIC — Brand & Marketing`). Memilih PIC memunculkan **hanya** menu & data statistik `div-branding`. User dengan 1 role aktif langsung masuk `/portal`. Mengirim `userRoleId` milik user lain atau yang sudah `revokedAt` mengembalikan `403`.
- **US-2 (Reassign `KETUA` oleh `ADMIN`):** Sebagai *ADMIN (Kabid Medinkom)*, saya ingin memindahkan jabatan `KETUA` ke ketua baru dengan aman, agar pergantian kepemimpinan langsung berlaku.
  - **AC:** Reassign berjalan dalam 1 `prisma.$transaction`; `KETUA` lama langsung ter-revoke dan sesinya dihapus; minimal 1 `KETUA` aktif selalu terjaga; tercatat di `AuditLog` (`KETUA_REASSIGNED`).
- **US-3 (Proker → Event):** Sebagai *KEPALA_BIDANG*, saya ingin mengajukan Proker untuk di-ACC `KETUA` dan dikonversi menjadi Event seluruh anggota.
  - **AC:** `KEPALA_BIDANG` hanya bisa mengajukan Proker untuk bidangnya; hanya `KETUA` yang bisa ACC/Revisi/Tolak (wajib alasan saat revisi/tolak); konversi menghasilkan `Event` baru (`category: "genbi"`, `sourceProkerId` terisi).
- **US-4 (Absensi Tanpa Approval):** Sebagai *ANGGOTA*, saya ingin absen tanpa menunggu verifikasi manual dengan opsi foto dan/atau GPS.
  - **AC:** Absen tersimpan instan saat `attendanceOpen === true`; duplikasi `(eventId, userId)` ditolak (`409`); `checkInMethod` & `geoCheckStatus` tersimpan akurat untuk ditampilkan ke `PIC` & `KETUA`.
- **US-5 (PIC Export & `PerformanceReport`):** Sebagai *PIC_MONITORING*, saya ingin mengunduh laporan bidang pantauan saya dan mengirim Laporan Kinerja ke `KETUA`.
  - **AC:** PIC gagal (`403`) membaca data bidang selain `scopeDivisionId`-nya; ekspor CSV menetralkan awalan `=`, `+`, `-`, `@`; `PerformanceReport` terkirim langsung terlihat di halaman `/reports` milik `KETUA`.

---

## 9. Metrik Keberhasilan (KPI)

| Kategori | Metrik | Target v2.0 |
|---|---|---:|
| **Keamanan** | Lulus *negative-path* RBAC & `activeUserRoleId` spoofing tests | **`100%`** |
| **Kualitas** | Error TS / ESLint / Cakupan test jalur kritikal | `0` / `0` / **`>= 70%`** |
| **UX Switching** | Waktu pindah konteks role (klik → tampilan siap) | **`<= 1 detik`** |
| **Absensi** | Keberhasilan submit (termasuk foto R2 / fallback non-GPS) | **`>= 99%`** |
| **Proker** | Waktu siklus ACC → konversi menjadi Event | **`<= 2 klik`** pasca ACC |

---

## 10. Risiko, Asumsi & Ketergantungan

| Risiko | Level | Mitigasi |
|---|---|---|
| **SoD / Abuse of Privilege (`ADMIN` bisa reassign `KETUA`)** | Tinggi | `AuditLog` append-only wajib, minimal 1 `KETUA` aktif, revokasi sesi `KETUA` lama, & (v1.1) notifikasi email otomatis ke `KETUA` lama & baru |
| **Manipulasi absensi karena tanpa approval** | Sedang | Simpan *trust indicators* (`checkInMethod`, `geoCheckStatus`, `geoDistanceM`, `submittedAt`) + constraint unik `(eventId, userId)` + jendela `attendanceOpen` |
| **Stale `activeUserRoleId` saat role dicabut di tengah sesi** | Tinggi | Validasi ulang `UserRole` (`revokedAt IS NULL`) di DAL pada setiap request + `revokeUserSessions` saat revoke role administratif |
| **CSV Formula Injection pada export PIC** | Sedang | Sanitasi sel ekspor sesuai panduan OWASP WSTG |
| **GPS indoor / izin ditolak / privasi lokasi** | Sedang | Jadikan GPS **opsional** (bukan pemblokir), tampilkan *consent notice*, & hapus koordinat mentah `<= 30 hari` |
| **Drift antara `PRD.md` & `PRD_V2.md`** | Rendah | Tandai `PRD_V2.md` sebagai acuan implementasi aktif; perbarui `PHASE_1_AUTH_SPEC.md` & `PHASE_FORMS_RHF_TANSTACK_SPEC.md` mengikuti `PRD_V2.md` |

---

## 11. Timeline Ringkas (MVP Operasional `v2.0`)

| Fase | Scope Utama | Estimasi |
|---|---|---|
| **Fase 0** | Setup Neon + Prisma v7, RHF/TanStack Query/Sonner, Feature Flags, fix 2 ESLint error | `2–3 hari` |
| **Fase 1** | Better Auth + 5-Role `UserRole` + **`/select-role` & Role Switcher** + Users/Reassign `KETUA` + Form Wave 1 | `5–6 hari` |
| **Fase 2** | Cloudflare R2 + Event CRUD + Absensi Tanpa Approval (Foto & GPS) | `4–5 hari` |
| **Fase 3** | Modul `ProgramKerja` → ACC `KETUA` → Konversi Event | `3–4 hari` |
| **Fase 4** | Modul `PIC_MONITORING`, Export CSV/Excel/PDF, & `PerformanceReport` → `KETUA` | `4–5 hari` |
| **Fase 5** | Testing (*negative-path* RBAC & role switching), UAT, & Deploy Vercel | `3–4 hari` |
| **Fase 6 (v1.1)** | Notifikasi Email/WA + opsi reaktivasi modul diparkir (`Tugas`, `Konten`, `Rapor`) | Opsional |

---

## 12. Referensi Terverifikasi

1. **PRD Baseline GENergy (`v1.1.0`)** — [PRD.md](file:///D:/Developer/GENergy/docs/PRD.md)
2. **Stackra ADR-0273 — Active Role (One Presentation Role per Session)** — https://docs.stackra.figentra.com/adr/0273-active-role-within-a-tenant
3. **WorkOS — Multi-Tenant Session Management & Role Switching Patterns** — https://workos.com/blog/multi-tenant-session-management
4. **OWASP Authorization Cheat Sheet & NIST SP 800-53 (Separation of Duties)** — https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html & https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53r5.pdf
5. **OWASP WSTG — CSV Injection Mitigation** — https://wstg.owasp.org/latest/11-Injection/12-CSV_Injection/
6. **Neon Docs — Connect Prisma ORM v7 to Neon** — https://neon.com/docs/guides/prisma
7. **Better Auth Docs — Session Management & Access Control** — https://github.com/better-auth/better-auth/blob/main/docs/content/docs/concepts/session-management.mdx
8. **W3C Geolocation Specification & Privacy Considerations** — https://w3c.github.io/geolocation/
