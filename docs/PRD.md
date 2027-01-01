# Product Requirements Document (PRD) — GENergy

| Field | Detail |
|---|---|
| **Produk** | GENergy — Portal Internal & Manajemen Keaktifan GenBI Komisariat Universitas Siliwangi |
| **Versi Dokumen** | `v1.1.0` (ditambahkan arsitektur folder *feature-based* & proyeksi migrasi kode existing) |
| **Status** | Draft Siap Review (Acuan Development Takeover) |
| **Tanggal** | 29 Desember 2026 |
| **Baseline Codebase** | Commit `a973f69` — Skor Kesiapan Produksi **`44.73 / 100` (Grade `D+`)**, Skor Prototipe UI **`71.21 / 100` (Grade `B-`)** |
| **Framework Eksisting** | Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, TypeScript `5`, Tailwind CSS `4.3.3`, Framer Motion `15` |
| **Autentikasi Terpilih** | **Better Auth** (self-hosted di PostgreSQL sendiri, plugin `username` untuk login NPM + password, `admin` + `createAccessControl` RBAC custom, `nextCookies`) |
| **Database & Storage** | **PostgreSQL + Prisma ORM v7** (`prisma.config.ts` + `@prisma/adapter-pg`) + **Cloudflare R2** (presigned PUT/GET URL) *(lihat ADR-001 di bawah)* |
| **Deployment** | **Vercel** (Next.js 16 app) + **Supabase Cloud Postgres / Neon** (database terkelola) |

> [!IMPORTANT]
> **ADR-001 — Rekonsiliasi Pilihan Stack (Database & Storage):**
> Pada tahap klarifikasi tercatat dua preferensi: **(A2)** PostgreSQL mandiri (Neon/Railway/VPS) + Prisma + Cloudflare R2, dan **(A3)** Vercel + Supabase Cloud (DB & Storage). PRD ini menetapkan arsitektur **portabel berbasis standar terbuka** agar tidak *vendor-locked*:
> - **Hosting Aplikasi:** Vercel (Next.js 16 App Router + `proxy.ts` + Cron/Background Jobs).
> - **Database Utama:** PostgreSQL yang diakses eksklusif melalui **Prisma ORM v7** (`@prisma/adapter-pg`). String koneksi `DATABASE_URL` kompatibel penuh baik dengan **Supabase Postgres** (pooled + direct connection) maupun **Neon / Railway / VPS Postgres**.
> - **File Storage Utama:** **Cloudflare R2** (S3-compatible, zero egress fee) menggunakan protokol *two-step presigned URL* (`/api/uploads/presign` → `PUT` langsung ke R2 → `/api/uploads/complete`). Alternatif *fallback* 1-dashboard: **Supabase Storage** (melalui antarmuka adaptor `StorageProvider` sehingga perpindahan cukup 1 modul).
> - Keputusan penyedia Postgres final (**Supabase Postgres** vs **Neon**) dan Storage final (**Cloudflare R2** vs **Supabase Storage**) **wajib dikunci pada Fase 0**.

---

## 1. Executive Summary

- **Problem Statement:** Repositori GENergy hasil *takeover* (`a973f69`) memiliki desain antarmuka dan alur prototipe yang kuat (`71.21/100`), namun **belum dapat digunakan secara nyata oleh pengurus dan anggota GenBI Unsil** karena seluruh data & autentikasi masih disimpan di `localStorage` (`0` backend, password tidak divalidasi, *Role Switcher* terbuka untuk semua pengguna), absensi otomatis disetujui tanpa verifikasi, poin keaktifan tidak dibatasi/dinormalisasi (bisa melebihi `100/100`), dan file bukti tidak benar-benar terunggah.
- **Proposed Solution:** Melakukan transformasi bertahap dari prototipe *client-side* menjadi aplikasi *production-grade* berbasis **Next.js 16 + Better Auth + PostgreSQL (Prisma v7) + Cloudflare R2** dengan *server-only Data Access Layer (DAL)*, RBAC ketat berbasis role & divisi, alur verifikasi absensi yang auditable, *ledger* poin terkelola per periode kepengurusan, refaktor modul monolith, notifikasi otomatis (Email/WhatsApp pada v1.1), serta perencanaan absensi berbasis geolocation (*geofencing* pada v2.0).
- **Success Criteria (Target 90 Hari Pasca Rilis v1.0):**
  1. Skor audit kesiapan produksi naik dari **`44.73 / 100`** menjadi **`>= 85 / 100`** (`0` error ESLint, `0` error TypeScript, `>= 70%` cakupan test untuk jalur kritikal auth/RBAC/poin).
  2. **`0`** kerentanan *auth bypass*, *privilege escalation*, atau IDOR pada pengujian *negative path* langsung ke setiap endpoint/Server Action.
  3. **`>= 95%`** anggota aktif GenBI Unsil berhasil login dan mengisi minimal 1 absensi/tugas pada 30 hari pertama tanpa intervensi manual database.
  4. **`100%`** transaksi poin keaktifan tercatat dalam *Point Ledger* teraudit dan konsisten terhadap skala yang ditampilkan (`0` anomali skor > batas maksimum).
  5. Waktu muat API/DAL *p95* **`<= 300 ms`** untuk dataset hingga `5.000` catatan absensi dan **`>= 99%`** keberhasilan upload file ke R2.

---

## 2. Latar Belakang, Masalah & Hasil Riset Aplikasi Serupa

### 2.1 Konteks Organisasi & Masalah Eksisting

**GenBI (Generasi Baru Indonesia) Komisariat Universitas Siliwangi** adalah komunitas penerima Beasiswa Bank Indonesia di Tasikmalaya yang aktif menyelenggarakan program kerja kolaboratif bersama KPw Bank Indonesia Tasikmalaya (seperti *BI Goes to Campus*, *Cinta Bangga Paham Rupiah*, *GenBI Mengabdi*, dan edukasi QRIS). Berdasarkan audit kode baseline pada `D:\Developer\GENergy`:

| # | Masalah Kritis Baseline | Lokasi Referensi | Dampak |
|---|---|---|---|
| 1 | Auth palsu: `login()` menerima password apa pun yang tidak kosong; `AUTH_KEY = "true"` di `localStorage` | `src/context/GenbiContext.tsx:136-179` | Siapa pun dapat masuk sebagai akun mana pun hanya dengan NPM |
| 2 | *Role Switcher* demo tampil di sidebar untuk semua role | `src/app/portal/page.tsx:274-283` | Eskalasi hak akses bebas ke `super_user` |
| 3 | Tidak ada database, API, file storage, atau server-side DAL | Seluruh `src/` (`0` API routes, `0` `proxy.ts`) | Data tidak sinkron antar perangkat dan hilang saat *clear browser* |
| 4 | Absensi *auto-approve* & tidak menarik poin saat status diubah ke `izin`/`sakit`; `verifyAttendance` tidak punya UI | `src/context/GenbiContext.tsx:287-342` | Manipulasi poin tanpa verifikasi panitia/admin |
| 5 | Poin kumulatif tanpa normalisasi sementara UI menampilkan `/ 100` | `DashboardModule.tsx:177`, `MonitoringModule.tsx:258` | Anomali skor (contoh: `96 + 15 = 111 / 100`) |
| 6 | Upload bukti Event/Tugas/Konten dummy (hanya `file.name`); foto Rapor disimpan sebagai Base64 di `localStorage` | `EventsModule.tsx:345`, `RaporModule.tsx:52-58` | Bukti tidak tersimpan di server & risiko *quota exceeded* (~5 MB) |
| 7 | Kalender hardcode Desember 2026 (`day === 27`); gap navigasi mobile (tanpa *Logout* & *Monitoring*) | `DashboardModule.tsx:36-447`, `portal/page.tsx:363-432` | UX rusak di luar Desember 2026 dan pengurus mobile terkunci |
| 8 | Monolith `ContentModule.tsx` (`1.848` baris fisik / `22.2%` kode), `3` ESLint error, `4/23` context actions *dead code*, URL eksternal tanpa validasi skema | `ContentModule.tsx:743,790`, `MonitoringModule.tsx:392`, `skiper.tsx:132` | Sulit dirawat & potensi XSS `javascript:` saat multi-user |

### 2.2 Ringkasan Riset & Benchmark Aplikasi Serupa

| Referensi Produk / Panduan | Pola Industri Utama yang Dipelajari | Implikasi / Rekomendasi untuk GENergy |
|---|---|---|
| **CampusGroups** (Ready Education) | Hub tunggal organisasi kampus, pendaftaran terstruktur, *approval workflow* yang terlacak, dan pelaporan lintas grup secara *real-time* | Satukan manajemen periode kepengurusan, keanggotaan divisi, dan pelaporan BPH/MSDM dengan *audit trail* setiap persetujuan |
| **Anthology Engage** (*Points Best Practices*) | Kerangka poin berjenjang (*signature event* lebih tinggi daripada kegiatan rutin), kombinasi **Milestone Rewards** + **Leaderboard Top 10** agar seluruh anggota tetap termotivasi, dan peninjauan tahunan oleh koordinator | Terapkan **Point Ledger** berbasis periode kepengurusan + **Milestone Badge** (bukan hanya *rank* #1–#3) + kategori bobot event yang terdokumentasi |
| **Faryen & ClickUp** (*Social Media Content Workflow*) | *Version control* untuk tiap revisi, **lock versi setelah Final Approval** (perubahan material memaksa *re-review*), alasan tertulis wajib saat minta revisi, *compliance check* kondisional, serta pencatatan **URL publikasi live** | Tingkatkan `ContentModule`: arsipkan riwayat brief/revisi, kunci konten pasca-ACC, wajibkan `adminFeedback` saat `revision`, tambahkan checklist *brand/logo BI*, dan simpan `publishedUrl` |
| **run.events** (*Check-In Logs*) | Pencegahan *duplicate check-in*, pencatatan timestamp + metode check-in + identitas operator/verifikator, analitik *no-show*, serta **ekspor Excel/CSV** | Catat `verifiedById`, `verifiedAt`, `rejectionReason`, dan sediakan **Export CSV/Excel** rekap absensi & keaktifan |
| **W3C Geolocation & Geofencing Best Practice** | Browser Geolocation hanya *point-in-time* (memerlukan HTTPS & izin eksplisit), validasi `coords.accuracy` (mis. `<= 75 m`), rumus **Haversine** + buffer (+10 m), kontrol anti-spoofing (kombinasi QR/kode sesi + timestamp), serta minimisasi & retensi data lokasi | Jadikan **Fase 7 (v2.0 — Planning Only)** dengan *consent banner*, perhitungan Haversine **di server**, batas akurasi GPS, fallback manual jika ditolak/indoor, dan penghapusan otomatis koordinat mentah setelah masa retensi |
| **OWASP Next.js Security Cheat Sheet & Next.js 16 Docs** | Gunakan `proxy.ts` (pengganti `middleware.ts`) hanya untuk redirect optimistik; **otorisasi wajib di Data Access Layer (DAL)** + DTO minimal; jangan percaya cek *client-side* | Terapkan Better Auth (`admin` + `createAccessControl`) di DAL server-only, `proxy.ts` untuk `/portal`, dan *negative-path security tests* |

---

## 3. Tujuan Produk, Target Pengguna & Non-Goals

### 3.1 Tujuan Produk

1. **Keamanan & Integritas Data:** Menggantikan seluruh mekanisme demo *client-side* dengan autentikasi server-side, otorisasi berbasis role & divisi (RBAC + *resource ownership*), dan penyimpanan PostgreSQL persisten.
2. **Operasional Harian Tanpa Friksi:** Menyediakan alur lengkap Event → Absensi → Verifikasi → Poin, Tugas → Submit → Penilaian, dan Team Konten 4 tahap dengan penyimpanan file asli di Cloudflare R2.
3. **Transparansi Evaluasi:** Menyajikan *Point Ledger*, rapor evaluasi resmi siap cetak PDF, dan dashboard monitoring MSDM/BPH yang akurat lintas periode kepengurusan.
4. **Kesiapan Ekspansi:** Menyiapkan fondasi notifikasi otomatis (Email/WhatsApp) di v1.1 dan rancangan geofencing absensi di v2.0.

### 3.2 Target Pengguna & Persona (5 Profil Akses)

| Persona | Role Teknis + Cakupan Divisi | Kebutuhan Utama | Konteks Penggunaan |
|---|---|---|---|
| **BPH Inti (Ketua/Wakil/Sekum)** | `super_user` (`div-bph`) | Mengelola akun, role, periode kepengurusan, event skala BI/GenBI, memantau seluruh divisi, dan meninjau audit log | Desktop utama (rapat/evaluasi) + mobile (monitoring cepat) |
| **Kadiv / BPH Biro Medinkom** | `admin` (`div-medinkom`) | Membentuk tim konten (satuan & batch *anchor-first*), meninjau & meng-ACC brief, mengunci konten final, dan memverifikasi event/tugas divisi | Desktop & tablet (review desain/link) |
| **Kadiv / BPH Bidang MSDM** | `admin` (`div-msdm`) | Memantau KPI keaktifan seluruh anggota lintas divisi, mengidentifikasi anggota `< threshold`, memverifikasi rekam jejak prestasi/kesibukan, dan mengekspor rekap | Desktop (analisis & rapor akhir periode) |
| **Kadiv / BPH Bidang Lain** (Soslingmas, Pend, Ekraf, Branding) | `admin` (divisi masing-masing) | Membuat event & tugas khusus bidang, memverifikasi absensi peserta bidangnya, dan menilai tugas anggota bidangnya | Mobile (saat acara) & desktop (penilaian) |
| **Anggota GenBI Unsil** | `anggota` (1 divisi) | Login cepat dengan NPM, melihat *Fokus Terdekat*, mengisi absensi event + bukti foto, mengumpulkan tugas, berkolaborasi di Team Konten, dan mencetak rapor pribadi | **Mobile-first** (di lokasi event/kampus) |

### 3.3 Non-Goals (Di Luar Scope Dokumen Ini)

- **Tidak** membangun aplikasi native iOS/Android (fokus Web App responsif & PWA ringan bila dibutuhkan kemudian).
- **Tidak** mengimplementasikan pengenalan wajah (*face recognition*/biometrik) untuk absensi karena risiko regulasi privasi data biometrik.
- **Tidak** mengintegrasikan *auto-posting* langsung ke API Instagram/TikTok (tim tetap mengunggah link hasil & `publishedUrl` secara manual).
- **Tidak** mengelola keuangan/kas organisasi atau pengadaan/anggaran LPJ pada v1.0.
- **Tidak** mendukung *multi-tenant / multi-komisariat* di luar Universitas Siliwangi pada v1.0 (cukup siapkan desain bersih yang tidak menutup ekspansi di masa depan).
- **Fase 7 (Geolocation Attendance)** **hanya berupa perencanaan arsitektur & requirement** — tidak diimplementasikan pada sprint v1.0.

---

## 4. Arsitektur & Alur Sistem

### 4.1 Arsitektur Produksi (Overview)

```mermaid
flowchart LR
    Client["Browser / Mobile Web (Next.js Client)"] --> Proxy["Next.js 16 proxy.ts (Optimistic Redirect)"]
    Proxy --> App["Next.js 16 App Router (RSC, Server Actions, Route Handlers)"]
    App --> Auth["Better Auth (/api/auth/[...all], username + admin RBAC)"]
    App --> DAL["Server-Only Data Access Layer (Authorization + DTO)"]
    Auth --> Prisma["Prisma ORM v7 (@prisma/adapter-pg)"]
    DAL --> Prisma
    Prisma --> DB[("PostgreSQL (Supabase Postgres / Neon)")]
    App --> UploadAPI["Upload Intent API (/api/uploads/presign & complete)"]
    UploadAPI --> R2[("Cloudflare R2 (Private Bucket)")]
    Client -- "Direct PUT (Presigned URL)" --> R2
    Cron["Vercel Cron / Job Queue (v1.1)"] --> Notif["Notification Service (Email / WhatsApp Gateway)"]
    Notif --> DAL
```

### 4.2 Alur Autentikasi & Otorisasi (Better Auth + `proxy.ts` + DAL)

```mermaid
sequenceDiagram
    actor User as Anggota / Pengurus
    participant UI as Login Page (3D ID Card)
    participant AuthAPI as /api/auth/sign-in/username
    participant DB as PostgreSQL (user, account, session)
    participant Proxy as proxy.ts (/portal/*)
    participant DAL as Server-Only DAL

    User->>UI: Input NPM + Password
    UI->>AuthAPI: POST { username: npm, password }
    AuthAPI->>DB: Cari user.username (normalized) & verifikasi hash password
    alt Kredensial tidak valid / akun nonaktif
        AuthAPI-->>UI: 401 INVALID_USERNAME_OR_PASSWORD (timing-safe)
    else Kredensial valid
        AuthAPI->>DB: INSERT session (opaque token, expiresAt)
        AuthAPI-->>UI: Set HttpOnly Secure SameSite=Lax Cookie
        UI->>Proxy: GET /portal
        Proxy-->>DAL: Cookie ada -> lanjutkan request (optimistik)
        DAL->>DB: auth.api.getSession() + cek role & divisionId
        DAL-->>User: Render halaman dengan DTO minimal sesuai hak akses
    end
```

### 4.3 State Machine Workflow Team Konten (v1.0)

```mermaid
flowchart LR
    A["draft_brief (Tim & Tema dibuat)"] --> B["review_brief (Brief dikirim)"]
    B -->|"Minta Revisi (Wajib feedback)"| C["revision (Arsip versi brief lama)"]
    C -->|"Upload Revisi Brief"| B
    B -->|"ACC Brief (+Checklist BI)"| D["brief_acc (Produksi konten)"]
    D --> E["content_submitted (Link + caption dikirim)"]
    E -->|"Minta Revisi Final (Wajib feedback)"| D
    E -->|"Verifikasi Selesai (+Published URL)"| F["completed (Locked + Poin Ledger)"]
```

### 4.4 Alur Absensi Berbasis Geolocation (Fase 7 / v2.0 — Planning Only)

```mermaid
sequenceDiagram
    actor Member as Anggota
    participant Web as Mobile Web (HTTPS)
    participant API as POST /api/attendances/check-in
    participant Geo as Server Haversine Validator
    participant DB as PostgreSQL

    Member->>Web: Klik "Isi Kehadiran" (Consent notice tampil)
    Web->>Web: navigator.geolocation.getCurrentPosition(highAccuracy: true)
    alt Izin ditolak / akurasi > 75 m / indoor
        Web-->>Member: Tawarkan Fallback Manual (Kode Sesi + Foto Bukti -> pending)
    else Koordinat valid diperoleh
        Web->>API: { eventId, lat, lng, accuracyM, idempotencyKey, proofKey? }
        API->>Geo: Hitung jarak Haversine ke (event.latitude, event.longitude)
        Geo-->>API: { distanceM, withinFence: distanceM <= radiusM + 10 }
        API->>DB: Simpan attendance + geo metadata terenkripsi/minimal + status
        API-->>Web: status ("approved" opsional / "pending" jika di luar radius/low accuracy)
    end
```

---

## 5. Skema Data / ERD

Skema awal menggunakan **Prisma ORM v7** (`prisma.config.ts` menyimpan `DATABASE_URL`; `schema.prisma` mendefinisikan model). Seluruh tabel autentikasi mengikuti kontrak **Better Auth** + plugin `username` & `admin`.

```mermaid
erDiagram
    DIVISION ||--o{ USER : "memiliki"
    PERIOD ||--o{ EVENT : "menaungi"
    PERIOD ||--o{ TASK : "menaungi"
    PERIOD ||--o{ CONTENT_PROJECT : "menaungi"
    PERIOD ||--o{ POINT_LEDGER : "mencatat"

    USER ||--o{ SESSION : "punya"
    USER ||--o{ ACCOUNT : "punya"
    USER ||--o{ ATTENDANCE : "mengirim"
    USER ||--o{ TASK_SUBMISSION : "mengirim"
    USER ||--o{ ACTIVITY_RECORD : "mencatat"
    USER ||--o{ CONTENT_MEMBER : "tergabung"
    USER ||--o{ POINT_LEDGER : "menerima"
    USER ||--o{ NOTIFICATION_PREFERENCE : "mengatur"
    USER ||--o{ NOTIFICATION_LOG : "menerima"
    USER ||--o{ AUDIT_LOG : "melakukan"

    EVENT ||--o{ ATTENDANCE : "menerima"
    DIVISION ||--o{ EVENT : "cakupan_bidang"
    TASK ||--o{ TASK_SUBMISSION : "menerima"
    DIVISION ||--o{ TASK : "cakupan_bidang"

    CONTENT_PROJECT ||--o{ CONTENT_MEMBER : "beranggota"
    CONTENT_PROJECT ||--o{ CONTENT_REVISION : "riwayat_versi"
    DIVISION ||--o{ CONTENT_PROJECT : "cakupan_bidang"

    USER {
        string id PK
        string username UK "NPM ter-normalisasi (Better Auth)"
        string displayUsername "NPM asli"
        string email UK
        string name "Nama lengkap"
        string passwordHash "Disimpan di ACCOUNT oleh Better Auth"
        string role "super_user | admin | anggota"
        string divisionId FK
        string prodi
        string phoneWa "Opsional (v1.1 WA notif)"
        boolean isActive
        boolean mustChangePassword
        datetime createdAt
    }
    SESSION {
        string id PK
        string userId FK
        string token UK
        datetime expiresAt
        string ipAddress
        string userAgent
    }
    ACCOUNT {
        string id PK
        string userId FK
        string providerId "credential"
        string accountId
        string password "scrypt/bcrypt hash"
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
        int maxNormalizedScore "default 100"
    }
    EVENT {
        string id PK
        string periodId FK
        string divisionId FK "nullable untuk BI/GenBI"
        string category "bidang | genbi | bi"
        string title
        text description
        datetime eventDate
        string location
        boolean attendanceOpen
        int pointsReward
        string checkInCodeHash "Opsional kode sesi"
        float latitude "v2.0 nullable"
        float longitude "v2.0 nullable"
        int geofenceRadiusM "v2.0 default 100"
        boolean geofenceEnabled "v2.0 default false"
        string createdById FK
    }
    ATTENDANCE {
        string id PK
        string eventId FK
        string userId FK
        string idempotencyKey UK
        string status "hadir | izin | sakit"
        string verificationStatus "pending | approved | rejected"
        text notes
        string proofFileKey "Cloudflare R2 object key"
        string proofFileName
        string rejectionReason
        string verifiedById FK "nullable"
        datetime verifiedAt
        float geoDistanceM "v2.0 nullable"
        float geoAccuracyM "v2.0 nullable"
        string geoCheckStatus "v2.0 skipped|inside|outside|low_accuracy"
        datetime submittedAt
    }
    TASK {
        string id PK
        string periodId FK
        string divisionId FK "nullable = semua"
        string title
        text description
        datetime deadline
        int maxPoints
        string submissionType "link | file | text"
        string createdById FK
    }
    TASK_SUBMISSION {
        string id PK
        string taskId FK
        string userId FK
        text content
        string fileKey "R2 object key"
        string fileName
        string status "submitted | graded"
        int score
        text feedback
        string gradedById FK "nullable"
        datetime gradedAt
        datetime submittedAt
    }
    CONTENT_PROJECT {
        string id PK
        string periodId FK
        string divisionId FK
        string teamName
        string theme
        text description
        datetime briefDeadline
        datetime contentDeadline
        string status "draft_brief|review_brief|revision|brief_acc|content_submitted|completed"
        boolean isLocked "true saat brief_acc/completed"
        string publishedUrl "URL live IG/TikTok"
        int pointsReward
        string createdById FK
    }
    CONTENT_MEMBER {
        string id PK
        string projectId FK
        string userId FK
    }
    CONTENT_REVISION {
        string id PK
        string projectId FK
        string stage "brief | final"
        int versionNo
        json payload "summary/platform/refLink atau contentLink/caption"
        string fileKey "R2 object key"
        string decision "submitted | revision | approved | completed"
        text feedback
        string actorId FK
        datetime createdAt
    }
    ACTIVITY_RECORD {
        string id PK
        string userId FK
        string periodId FK
        string type "kesibukan | prestasi"
        string title
        string categoryOrLevel
        string organizer
        string periodOrYear
        string proofFileKey "R2 object key"
        string verificationStatus "pending | approved | rejected"
        string verifiedById FK
    }
    POINT_LEDGER {
        string id PK
        string userId FK
        string periodId FK
        string sourceType "attendance | task | content | activity | adjustment"
        string sourceId
        int deltaPoints "bisa negatif saat koreksi/revoke"
        string reason
        string actorId FK
        datetime createdAt
    }
    UPLOAD_OBJECT {
        string id PK
        string key UK
        string ownerId FK
        string entityType "attendance|task|content|activity"
        string mimeType
        int sizeBytes
        string status "pending | verified | deleted"
        datetime createdAt
    }
    NOTIFICATION_PREFERENCE {
        string id PK
        string userId FK
        string channel "email | whatsapp"
        boolean deadlineReminder
        boolean verificationStatus
        boolean contentReview
    }
    NOTIFICATION_LOG {
        string id PK
        string userId FK
        string channel "email | whatsapp"
        string templateKey
        string dedupeKey UK "cegah kirim ganda"
        string status "queued | sent | failed"
        text errorMessage
        datetime sentAt
    }
    AUDIT_LOG {
        string id PK
        string actorId FK
        string action "ROLE_CHANGE | ATTENDANCE_VERIFY | CONTENT_ACC | DELETE_EVENT | dll"
        string entityType
        string entityId
        json metadata
        datetime createdAt
    }
```

*Catatan indeks & constraint kunci:* `@@unique([eventId, userId])` pada `ATTENDANCE` (cegah dobel absen), `@@unique([taskId, userId])` pada `TASK_SUBMISSION`, `@@unique([projectId, userId])` pada `CONTENT_MEMBER`, serta indeks komposit pada `POINT_LEDGER(userId, periodId)` dan `NOTIFICATION_LOG(status, sentAt)`.

---

## 6. Struktur Folder Feature-Based & Proyeksi Implementasi dari Kode Existing

Arsitektur direktori menggunakan pendekatan **feature-based** yang mengadaptasi pola *Bulletproof React* dan *Feature-Sliced Design (FSD)* untuk **Next.js 16 App Router**:
- `src/app/` hanya bertugas sebagai **routing layer** (halaman, layout, loading/error boundaries, dan Route Handlers).
- Seluruh logika bisnis, query server-only (DAL), Server Actions, validasi Zod, dan komponen fitur terenkapsulasi di dalam `src/features/<feature-name>/`.
- Infrastruktur lintas fitur (Prisma, Better Auth, R2, adaptor notifikasi, utilitas murni) diletakkan di `src/lib/` dan UI primitif netral di `src/components/ui/`.

### 6.1 Target Struktur Folder Lengkap

```text
D:\Developer\GENergy\
├── .github/
│   └── workflows/
│       └── ci.yml                          # tsc, eslint, build, vitest pada setiap PR
├── docs/
│   ├── PRD.md                              # Dokumen ini
│   └── specs/                              # Spesifikasi teknis per fase (PHASE_X_SPEC.md)
├── prisma/
│   ├── schema.prisma                       # Model Better Auth + Domain GENergy
│   ├── migrations/                         # Migrasi PostgreSQL berversi
│   └── seed.ts                             # Migrasi dari src/data/seed.ts (+ div-msdm & div-branding)
├── public/
│   ├── fonts/                              # Self-hosted Plus Jakarta Sans & Geist Mono (next/font/local)
│   └── images/                             # Aset gambar terkompresi (target <= 800 KB)
├── src/
│   ├── proxy.ts                            # Next.js 16 optimistic session redirect (pengganti middleware.ts)
│   ├── app/                                # Routing layer SAJA (tanpa logika bisnis berat)
│   │   ├── globals.css
│   │   ├── layout.tsx                      # RootLayout + next/font/local
│   │   ├── page.tsx                        # Publik: merender <LandingPage /> dari features/landing
│   │   ├── (auth)/
│   │   │   └── login/
│   │   │       └── page.tsx                # Merender <LoginView /> dari features/auth
│   │   ├── (portal)/
│   │   │   ├── layout.tsx                  # Auth check server + <AppShell /> (Sidebar/BottomNav/⌘K)
│   │   │   ├── portal/
│   │   │   │   └── page.tsx                # Dashboard utama (RSC fetch DAL -> features/dashboard)
│   │   │   ├── events/
│   │   │   │   └── page.tsx                # Event, Absensi & Antrean Verifikasi
│   │   │   ├── tasks/
│   │   │   │   ├── page.tsx                # Daftar & submit tugas
│   │   │   │   └── grading/
│   │   │   │       └── page.tsx            # Halaman penilaian 2 langkah (admin/super_user)
│   │   │   ├── content/
│   │   │   │   └── page.tsx                # Team Konten, Batch Generator & Revision History
│   │   │   ├── rapor/
│   │   │   │   └── page.tsx                # Rapor & Prestasi + print A4 PDF
│   │   │   ├── monitoring/
│   │   │   │   └── page.tsx                # Monitoring MSDM + Performa Divisi + Export CSV/XLSX
│   │   │   ├── users/
│   │   │   │   └── page.tsx                # Manajemen akun, role & import CSV (super_user)
│   │   │   ├── audit/
│   │   │   │   └── page.tsx                # Audit Log (super_user)
│   │   │   └── settings/
│   │   │       └── page.tsx                # Ganti password & preferensi notifikasi (v1.1)
│   │   └── api/
│   │       ├── auth/[...all]/route.ts      # Better Auth handler (toNextJsHandler)
│   │       ├── uploads/
│   │       │   ├── presign/route.ts        # Step A: validasi auth/MIME/size -> presigned PUT URL R2
│   │       │   ├── complete/route.ts       # Step B: verifikasi HEAD object -> tandai verified
│   │       │   └── view/[id]/route.ts      # Presigned GET URL sementara pasca cek otorisasi DAL
│   │       ├── exports/
│   │       │   └── route.ts                # Export CSV/Excel terproteksi + sanitasi formula injection
│   │       ├── attendances/
│   │       │   └── check-in/route.ts       # [v2.0] Endpoint check-in + validasi Haversine server-side
│   │       └── cron/
│   │           └── reminders/route.ts      # [v1.1] Vercel Cron pengingat deadline (dilindungi CRON_SECRET)
│   │
│   ├── features/                           # Modul bisnis terisolasi (setiap folder punya index.ts)
│   │   ├── landing/
│   │   │   ├── components/                 # HeroSection, ProgramShowcase, DivisionsAccordion, EcosystemSection
│   │   │   ├── data/                       # Konten statis landing (program, divisi, pilar)
│   │   │   └── index.ts
│   │   ├── auth/
│   │   │   ├── components/                 # LoginView, InteractiveIdCard, ChangePasswordForm, LogoutButton
│   │   │   ├── actions/                    # signInAction, signOutAction, changePasswordAction
│   │   │   ├── queries/                    # getCurrentSession, requireRole, requireDivisionAccess (DAL)
│   │   │   ├── schemas/                    # loginSchema, changePasswordSchema
│   │   │   └── index.ts
│   │   ├── users/
│   │   │   ├── components/                 # UsersTable, CreateUserModal, ImportUsersCsvModal, RoleSelect
│   │   │   ├── actions/                    # createUser, importUsersCsv, updateUserRole, toggleUserActive, resetPassword
│   │   │   ├── queries/                    # listUsers (DTO ter-scope), getUserById
│   │   │   ├── schemas/                    # userSchema, csvImportSchema
│   │   │   └── index.ts
│   │   ├── dashboard/
│   │   │   ├── components/                 # PointsHeroCard, FocusTodayCard, PodiumLeaderboard, DynamicMiniCalendar, ContentProgressCard
│   │   │   ├── queries/                    # getDashboardSummary, getLeaderboard, getMonthlyEventDots
│   │   │   ├── utils/                      # calendar.ts (berbasis new Date(), tanpa hardcode)
│   │   │   └── index.ts
│   │   ├── events/
│   │   │   ├── components/                 # EventList, EventCard, EventFormModal, AttendanceFormModal, VerificationQueue, GeofencePicker [v2.0]
│   │   │   ├── actions/                    # createEvent, updateEvent, archiveEvent, toggleAttendance, submitAttendance, verifyAttendance, bulkApprove
│   │   │   ├── queries/                    # listEvents, listPendingAttendances, getEventDetail
│   │   │   ├── schemas/                    # eventSchema, attendanceSchema, geofenceSchema [v2.0]
│   │   │   ├── utils/                      # haversine.ts [v2.0]
│   │   │   └── index.ts
│   │   ├── tasks/
│   │   │   ├── components/                 # TaskCard, TaskFormModal, SubmitTaskModal, GradingTaskList, GradingSubmissionGrid, GradeModal
│   │   │   ├── actions/                    # createTask, updateTask, archiveTask, submitTask, gradeSubmission
│   │   │   ├── queries/                    # listTasks, listTaskSubmissions
│   │   │   ├── schemas/                    # taskSchema, submissionSchema, gradeSchema
│   │   │   └── index.ts
│   │   ├── content/                        # Refaktor dari monolith ContentModule.tsx (1.848 baris fisik)
│   │   │   ├── components/
│   │   │   │   ├── ContentBoard.tsx        # Filter tabs + list card (pengganti shell utama)
│   │   │   │   ├── ProjectCard.tsx         # Kartu proyek + 4-stage stepper + action triggers
│   │   │   │   ├── CreateTeamModal.tsx     # Form tim tunggal + searchable member picker
│   │   │   │   ├── BatchGeneratorModal.tsx # Anchor-first round-robin batch generator
│   │   │   │   ├── ThemeDeadlineModal.tsx  # Edit tema & deadline menyusul
│   │   │   │   ├── BriefModal.tsx          # Upload / revisi brief
│   │   │   │   ├── ReviewBriefModal.tsx    # Review, wajib feedback saat revisi, checklist BI
│   │   │   │   ├── FinalSubmitModal.tsx    # Submit konten final + publishedUrl
│   │   │   │   └── RevisionHistoryDrawer.tsx # Arsip versi CONTENT_REVISION
│   │   │   ├── actions/                    # createProject, createProjectsBatch, updateTheme, submitBrief, reviewBrief, submitFinal, completeProject, reopenProject
│   │   │   ├── queries/                    # listContentProjects, getProjectRevisions
│   │   │   ├── schemas/                    # contentProjectSchema, briefSchema, reviewSchema, finalSubmitSchema
│   │   │   ├── utils/                      # teamDistribution.ts (shuffle & anchor-first algorithm)
│   │   │   └── index.ts
│   │   ├── rapor/
│   │   │   ├── components/                 # RaporPrintableSheet, ActivityList, AddActivityModal, VerifyActivityButton, MilestoneBadges
│   │   │   ├── actions/                    # addActivityRecord, deleteActivityRecord, verifyActivityRecord
│   │   │   ├── queries/                    # getMemberRapor
│   │   │   ├── schemas/                    # activitySchema
│   │   │   └── index.ts
│   │   ├── monitoring/
│   │   │   ├── components/                 # MonitoringKpis, DivisionBarChart, StatusDonutChart, DivisionPerformanceGrid, MemberDetailModal, ExportReportButton, AuditLogTable
│   │   │   ├── queries/                    # getMonitoringOverview, getDivisionPerformance, listAuditLogs
│   │   │   ├── utils/                      # donutSegments.ts (precomputed offset, fix ESLint immutability), csvSanitizer.ts
│   │   │   └── index.ts
│   │   └── notifications/                  # [Fase 6 — v1.1]
│   │       ├── components/                 # NotificationPreferencesForm, NotificationLogTable
│   │       ├── actions/                    # updatePreferences, retryFailedNotification
│   │       ├── queries/                    # getPreferences, listNotificationLogs
│   │       ├── services/                   # dispatcher.ts, templates/ (deadline, verification, content)
│   │       └── index.ts
│   │
│   ├── components/
│   │   ├── layout/                         # AppShell, DesktopSidebar, ContextHeader, MobileBottomNav, MobileMoreDrawer
│   │   └── ui/                             # Primitif netral: ResponsiveModal, CommandPalette, AnimatedNumber, Badge, Button, FileUploader
│   │
│   ├── lib/                                # Infrastruktur singleton & helper lintas fitur
│   │   ├── env.ts                          # Validasi env dengan Zod (fail-fast saat startup)
│   │   ├── prisma.ts                       # Singleton PrismaClient (@prisma/adapter-pg)
│   │   ├── auth.ts                         # Better Auth server config (username + admin + nextCookies)
│   │   ├── auth-client.ts                  # Better Auth client (createAuthClient + usernameClient)
│   │   ├── permissions.ts                  # createAccessControl RBAC + helper canView/canManage berbasis divisi
│   │   ├── points.ts                       # Helper transaksi POINT_LEDGER, normalisasi 0-100 & getPredicate()
│   │   ├── audit.ts                        # Helper pencatatan AUDIT_LOG
│   │   ├── storage/                        # Adaptor StorageProvider (r2.ts default, supabase.ts fallback)
│   │   ├── notifications/                  # [v1.1] Adaptor NotificationChannel (email.ts, whatsapp.ts)
│   │   ├── dates.ts                        # formatDateID, formatDateTimeID
│   │   ├── url.ts                          # safeHttpUrl() whitelist https:// & http://
│   │   └── cn.ts                           # clsx + tailwind-merge
│   │
│   └── types/
│       └── shared.ts                       # Enum & tipe ringan lintas fitur (Role, DivisionCode, PeriodDTO)
│
├── tests/
│   ├── unit/                               # teamDistribution, haversine, points normalization, url/csv sanitizer
│   ├── integration/                        # DAL authorization negative-path & Prisma transaction tests
│   └── e2e/                                # Playwright: login NPM, absensi->verify->poin, workflow konten
├── prisma.config.ts                        # Config Prisma ORM v7 (datasource.url di luar schema.prisma)
├── next.config.ts
├── eslint.config.mjs                       # Tambah rule import/no-restricted-paths (unidirectional)
├── tsconfig.json
└── .env.example
```

> [!TIP]
> **Aturan *Import Boundary* (Wajib Ditegakkan via ESLint `import/no-restricted-paths`):**
> 1. Aliran ketergantungan **searah**: `components/ui`, `lib`, `types` → `features/*` → `components/layout` & `app/`.
> 2. `src/lib/` dan `src/components/ui/` **dilarang** mengimpor dari `src/features/*` atau `src/app/`.
> 3. **Dilarang *deep cross-feature import*** (mis. `features/events` mengimpor internal `features/tasks/components/TaskCard`). Komunikasi antar fitur dilakukan dengan komposisi di layer `src/app/` atau melalui Public API (`features/<nama>/index.ts`) bila benar-benar dibutuhkan.
> 4. File query & mutasi server-side **wajib** menyertakan `import "server-only"` atau `"use server"` agar tidak pernah terbawa ke *client bundle*.

### 6.2 Proyeksi Implementasi: Perbandingan Kondisi Existing vs Target

```mermaid
flowchart TB
    subgraph Before["KONDISI EXISTING (Commit a973f69 — 18 File, 7.872 Baris Kode)"]
        B1["src/app/ (3 route saja: /, /login, /portal tab-state)"]
        B2["src/context/GenbiContext.tsx (610 baris: auth palsu + 23 actions + localStorage)"]
        B3["src/components/modules/ (6 file datar; ContentModule.tsx = 1.848 baris fisik)"]
        B4["0 Backend | 0 DB | 0 Storage | 0 Tests | 3 ESLint Errors"]
    end

    subgraph After["TARGET FEATURE-BASED (v1.0 Production-Ready)"]
        A1["src/app/ (Multi-route App Router + API routes + proxy.ts)"]
        A2["src/lib/ (Better Auth + Prisma v7 + R2 Adapter + DAL RBAC + Point Ledger)"]
        A3["src/features/ (10 modul terisolasi; tiap file komponen <= 400 baris)"]
        A4["PostgreSQL + R2 | CI + Negative-Path Security Tests | 0 ESLint Errors"]
    end

    Before -->|"Migrasi Inkremental (Strangler Fig, Fase 0–5)"| After
```

### 6.3 Peta Migrasi Lengkap File Existing (`18` File Kode + Aset + Konfigurasi)

| File Existing | Baris Fisik | Aksi | Target Baru | Catatan Perubahan Kunci | Fase |
|---|---:|---|---|---|---:|
| `src/app/page.tsx` | 5 | **Keep & Update** | `src/app/page.tsx` | Tetap ramping, import `<LandingPage />` dari `@/features/landing` | Fase 0–2 |
| `src/app/layout.tsx` | 34 | **Rewrite** | `src/app/layout.tsx` | Ganti `next/font/google` → `next/font/local`; hapus wrap `<GenbiProvider>` penuh | Fase 0–1 |
| `src/app/globals.css` | 41 | **Keep & Extend** | `src/app/globals.css` | Pertahankan theme & `.no-print`, tambah `@page` aturan cetak A4 potret | Fase 0, 5 |
| `src/app/login/page.tsx` | 180 | **Move & Split** | `src/app/(auth)/login/page.tsx` + `src/features/auth/components/LoginView.tsx` | Hubungkan ke Better Auth `/sign-in/username`; hapus lookup user publik sebelum login | Fase 1 |
| `src/app/portal/page.tsx` | 441 | **Split & Rewrite** | `src/app/(portal)/layout.tsx` + `src/components/layout/{AppShell,DesktopSidebar,MobileBottomNav,MobileMoreDrawer}.tsx` | Ubah tab state lokal → **App Router routes** (`/portal`, `/events`, `/tasks`, `/content`, `/rapor`, `/monitoring`); hapus Role Switcher prod; tambah menu mobile | Fase 1–2 |
| `src/components/landing/LandingPage.tsx` | 936 | **Split & Move** | `src/features/landing/components/*` + `data/*` | Pecah jadi `HeroSection`, `ProgramShowcase`, `DivisionsAccordion`, `EcosystemSection`; ganti `<img>` ke `<Image />` | Fase 0, 2 |
| `src/components/login/InteractiveIdCard.tsx` | 348 | **Move** | `src/features/auth/components/InteractiveIdCard.tsx` | Pertahankan animasi 3D lanyard; hanya tampilkan identitas nyata setelah sesi terverifikasi | Fase 1 |
| `src/components/ui/skiper.tsx` | 283 | **Refactor & Split** | `src/components/ui/{ResponsiveModal,CommandPalette,AnimatedNumber}.tsx` | Perbaiki error ESLint `setQuery("")` di `useEffect`; **hapus** export mati `SkiperTabs` | Fase 0 |
| `src/components/modules/DashboardModule.tsx` | 624 | **Split & Move** | `src/features/dashboard/{components,queries,utils}/*` | Pecah 5 kartu; hapus `formatDateID` unused; dinamiskan kalender (`new Date()`); normalisasi skor `POINT_LEDGER`; pindahkan kontrol role ke `features/users` | Fase 2, 5 |
| `src/components/modules/EventsModule.tsx` | 492 | **Split & Extend** | `src/features/events/{components,actions,queries,schemas}/*` | Tambah Edit/Delete CRUD, sambungkan `VerificationQueue` (`pending`→`approved`/`rejected`), upload R2 nyata, persiapan field geofence v2.0 | Fase 2–3 |
| `src/components/modules/TasksModule.tsx` | 693 | **Split & Extend** | `src/features/tasks/{components,actions,queries,schemas}/*` + route `/tasks/grading` | Pisah halaman penilaian ke sub-route; tambah Edit/Delete CRUD; upload R2; delta skor atomik ke `POINT_LEDGER` | Fase 3 |
| `src/components/modules/ContentModule.tsx` | **1.848** | **Split & Refactor** | `src/features/content/{components (9 file),actions,queries,schemas,utils}/*` | **Prioritas refaktor utama:** turun dari 1 file `1.848` baris menjadi ~9 file komponen (`~100–320` baris/file); tambah `CONTENT_REVISION`, *lock*, URL whitelist, `publishedUrl` | Fase 4 |
| `src/components/modules/RaporModule.tsx` | 402 | **Move & Rewrite** | `src/features/rapor/{components,actions,queries,schemas}/*` | Hapus Base64 di `localStorage` → R2 presigned upload; samakan palet `#00338D`/`#E31E24`; tambah verifikasi MSDM & `MilestoneBadges` | Fase 2, 5 |
| `src/components/modules/MonitoringModule.tsx` | 893 | **Split & Fix** | `src/features/monitoring/{components,queries,utils}/*` | Perbaiki error ESLint `offset += segLen` (pakai `donutSegments.ts` murni); ganti `<img>` ke `<Image />`; tambah `ExportReportButton` & `AuditLogTable` | Fase 0, 5 |
| `src/context/GenbiContext.tsx` | 610 | **Decompose & Replace** | `src/features/*/{actions,queries}/*` + `src/lib/{auth,permissions,points}.ts` | **Tidak lagi jadi god-context.** State domain pindah ke PostgreSQL/DAL; 4 dead actions (`verifyAttendance`, `registerMember`, `switchUser`, `loginAsRole`) dihidupkan sebagai fitur nyata atau dihapus (`switchUser`/`loginAsRole`) | Fase 1–3 |
| `src/data/seed.ts` | 309 | **Move & Extend** | `prisma/seed.ts` | Tambah user untuk `div-msdm` & `div-branding`, password hash awal, periode `2026/2027`, dan entri `POINT_LEDGER` awal | Fase 2 |
| `src/lib/utils.ts` | 81 | **Split** | `src/lib/{cn,permissions,dates,points,url}.ts` | Pisah concern styling, RBAC (konsistensi `canViewUser`), tanggal, predikat poin, dan validasi URL | Fase 0–2 |
| `src/types/genbi.ts` | 135 | **Refactor** | `src/types/shared.ts` + Prisma generated types + `features/*/schemas` | Hindari duplikasi tipe; sumber kebenaran utama berasal dari schema Prisma & inferensi Zod | Fase 2 |
| `public/{file,globe,next,vercel,window}.svg` | — | **Delete** | *(dihapus)* | 5 aset SVG bawaan `create-next-app` tidak terpakai | Fase 0 |
| `public/images/*` (6 file, `2.15 MB`) | — | **Optimize** | `public/images/*.webp` / terkompresi | Konversi/kompresi target total `<= 800 KB` + pakai `next/image` | Fase 0 |
| `README.md` | 36 | **Rewrite** | `README.md` | Ganti boilerplate dengan panduan setup lokal, env, migrasi Prisma, seed, & arsitektur feature-based | Fase 0 |

### 6.4 Strategi Migrasi Bertahap (Tanpa *Big-Bang Rewrite*)

Agar proyek tetap dapat dijalankan & diuji di setiap akhir fase (*Strangler Fig Pattern*):
1. **Fase 0:** Pertahankan route `/`, `/login`, `/portal` berjalan normal sambil membersihkan 3 error ESLint, dead SVG, self-host font, memecah `skiper.tsx`, dan menyiapkan scaffold `prisma/`, `src/lib/`, `.github/workflows/ci.yml`.
2. **Fase 1:** Aktifkan Better Auth + `src/proxy.ts` + route group `(auth)` & `(portal)`. Pindahkan `InteractiveIdCard` dan login form ke `src/features/auth/`. Hapus auth `localStorage` dan *Role Switcher*.
3. **Fase 2:** Jalankan `prisma/seed.ts`, nyalakan adaptor R2 (`/api/uploads/*`), lalu pecah navigasi tab `/portal` menjadi route nyata (`/events`, `/tasks`, `/content`, `/rapor`, `/monitoring`) sambil memigrasi 1 fitur demi 1 fitur dari `GenbiContext` ke `queries/` + `actions/`.
4. **Fase 3–4:** Lengkapi CRUD Event/Tugas & antrean verifikasi absensi, lalu pecah `ContentModule.tsx` (`1.848` baris) menjadi 9 file kecil di `src/features/content/components/`.
5. **Fase 5:** Hapus total `src/context/GenbiContext.tsx` yang sudah tidak terpakai, aktifkan `ExportReportButton` + `AuditLogTable`, lalu kunci *import boundaries* di `eslint.config.mjs` dan jalankan suite *negative-path security tests*.
6. **Fase 6–7:** Tambahkan folder `src/features/notifications/` (v1.1) dan `geofence` extension di dalam `src/features/events/` (v2.0) **tanpa mengubah** struktur folder atau fitur lain yang sudah stabil.

### 6.5 Proyeksi Perubahan Metrik Kode Pasca-Implementasi v1.0

| Indikator | Existing (`a973f69`) | Proyeksi Target (v1.0) |
|---|---:|---:|
| Ukuran file komponen terbesar | `1.848` baris fisik (`ContentModule.tsx`) | `<= 350–400` baris fisik |
| Jumlah *App Router routes* portal | `1` (`/portal` tab-state client) | `9` route terpisah (code-split + RSC) |
| Jumlah `localStorage` key untuk data/auth | `2` (`state` + `auth="true"`) | `0` (seluruhnya di PostgreSQL + HttpOnly cookie) |
| Cakupan `server-only` DAL | `0%` | `100%` endpoint & Server Action terproteksi |
| Ukuran aset `public/images/` | `2.205,8 KB (~2,15 MB)` | `<= 800 KB` (WebP + `next/image`) |
| Error ESLint / TypeScript | `3 error, 5 warn` / `0` | `0` / `0` (+ rule *import boundary*) |

---

## 7. Fase Pengembangan & Requirement Fungsional / Non-Fungsional

### Fase 0 — Setup Project, Stabilitas Baseline & Environment *(Belum Ada Fitur Bisnis Baru)*

- **Fungsional / Teknis:**
  - `F0-01`: Perbaiki **3 error ESLint** (`MonitoringModule.tsx:392`, `skiper.tsx:132`, `GenbiContext.tsx:133`) dan hapus `formatDateID` tidak terpakai + `SkiperTabs` + 5 file SVG boilerplate (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`).
  - `F0-02`: Self-host font `Plus Jakarta Sans` dan `Geist Mono` menggunakan `next/font/local` agar `npm run build` lulus di lingkungan offline/CI.
  - `F0-03`: Konfigurasi **Prisma ORM v7** (`prisma.config.ts`, `schema.prisma`, `src/lib/prisma.ts` dengan `@prisma/adapter-pg`), **Better Auth** scaffold, dan **Cloudflare R2** client (`StorageProvider` interface).
  - `F0-04`: Sediakan `.env.example` terdokumentasi (`DATABASE_URL`, `DIRECT_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `CRON_SECRET`).
  - `F0-05`: Finalisasi **ADR-001** (Supabase Postgres vs Neon, Cloudflare R2 vs Supabase Storage) dan pasang script `test` (Vitest) + GitHub Actions CI (`tsc --noEmit`, `npm run lint`, `npm run build`, `npm test`).
  - `F0-06`: Perbarui `README.md` (setup lokal, env, migrasi, seed, konvensi arsitektur) dan ganti `<img>` statis dengan `next/image` (kompresi aset `public/images/` dari `2.15 MB` ke `<= 800 KB`).
- **Non-Fungsional:**
  - `NFR0-01`: `npx tsc --noEmit`, `npm run lint`, dan `npm run build` wajib `exit code 0` di CI pada setiap *pull request*.
  - `NFR0-02`: Tidak ada *secret* atau credential yang ter-commit ke repositori (verifikasi `.gitignore`).

### Fase 1 — Autentikasi & Otorisasi (Better Auth + RBAC + DAL)

- **Fungsional:**
  - `F1-01`: Pasang **Better Auth** di `/api/auth/[...all]/route.ts` menggunakan `toNextJsHandler(auth)` + `prismaAdapter(prisma, { provider: "postgresql" })` + plugin `username()` (login NPM + password) + `admin()` + `nextCookies()` (ditempatkan paling akhir array plugins).
  - `F1-02`: Implementasikan login NPM + password pada `/login` dengan mempertahankan **Interactive 3D Hanging ID Card** (namun **tidak** membocorkan nama/divisi/prodi pengguna lain ke publik sebelum autentikasi berhasil — sebelum login tampilkan placeholder `"GenBIers"`).
  - `F1-03`: Implementasikan `src/proxy.ts` (`export async function proxy()`) untuk redirect optimistik pengguna tanpa cookie sesi dari `/portal/*` ke `/login`.
  - `F1-04`: Bangun **Server-Only Data Access Layer (DAL)** (`import "server-only"`) dengan `getSession()`/`verifySession()`, `createAccessControl` RBAC custom (`super_user`, `admin`, `anggota`) + pengecekan **cakupan divisi** (`div-medinkom`, `div-msdm`, divisi sendiri).
  - `F1-05`: **Hapus dropdown *Role Switcher* demo** dari sidebar produksi (pindahkan ke flag `NEXT_PUBLIC_DEMO_MODE=false` atau hapus total).
  - `F1-06`: Sediakan manajemen akun oleh `super_user`: tambah anggota (single & **import CSV**), aktif/nonaktif akun (`isActive`), ubah role/divisi, dan reset password sementara dengan flag `mustChangePassword = true`.
  - `F1-07`: Sediakan halaman ubah password mandiri dan **Logout** yang menghapus baris sesi di database (revokasi instan) dan dapat diakses di desktop maupun mobile.
- **Non-Fungsional:**
  - `NFR1-01`: Password di-hash menggunakan default Better Auth (*scrypt* / setara OWASP), cookie sesi wajib `HttpOnly`, `Secure` (prod), dan `SameSite=Lax`.
  - `NFR1-02`: Pesan error login wajib generik (`"NPM atau password salah"`) & *timing-safe* untuk mencegah enumerasi NPM.
  - `NFR1-03`: *Rate limiting* login maksimal `5` percobaan gagal per menit per IP+NPM (HTTP `429`).
  - `NFR1-04`: Seluruh mutasi & pembacaan data terproteksi wajib melewati DAL; UI check saja **dilarang** dianggap pengamanan.
  - `NFR1-05`: Setiap perubahan role, status akun, dan reset password tercatat di tabel `AUDIT_LOG`.

### Fase 2 — Fondasi Data, Storage, Point Ledger & Perbaikan UX Lintas Modul

- **Fungsional:**
  - `F2-01`: Migrasi seluruh `SEED_STATE` (`src/data/seed.ts`) ke skrip `prisma/seed.ts` (termasuk minimal 1 akun di `div-msdm` dan `div-branding` agar seluruh 7 divisi memiliki pengguna uji).
  - `F2-02`: Implementasikan **two-step Cloudflare R2 presigned upload** (`/api/uploads/presign` → direct `PUT` → `/api/uploads/complete` dengan verifikasi `HEAD`, ukuran & MIME) untuk bukti absensi, lampiran tugas, brief/hasil konten, dan bukti prestasi.
  - `F2-03`: Hapus penyimpanan Base64 dan state domain dari `localStorage` (`GenbiContext` direfaktor hanya untuk UI state ringan/session).
  - `F2-04`: Implementasikan **`POINT_LEDGER`** (append-only): setiap poin berasal dari transaksi tervalidasi; tampilkan baik **total poin mentah** maupun **skor ternormalisasi `0–100`** (atau hapus label `/ 100` dan definisikan ambang predikat per periode kepengurusan secara konsisten).
  - `F2-05`: Tambah dukungan **Periode Kepengurusan (`PERIOD`)** dengan 1 periode aktif (`2026/2027`) dan arsip periode sebelumnya (read-only).
  - `F2-06`: Dinamiskan kalender mini Dashboard berdasarkan `new Date()` (navigasi bulan sebelumnya/berikutnya) — hilangkan hardcode Desember 2026 & `day === 27`.
  - `F2-07`: Perbaiki navigasi mobile (`< md`): tambahkan menu drawer/sheet *"Lainnya"* yang memuat **Monitoring Anggota** (khusus `super_user` & `admin MSDM`), **Profil / Ganti Password**, **Beranda**, dan **Logout**.
- **Non-Fungsional:**
  - `NFR2-01`: Validasi tipe file upload (whitelist: `image/jpeg`, `image/png`, `image/webp`, `application/pdf`, `.docx`), ukuran maks `5 MB` untuk foto & `10 MB` untuk dokumen; presigned URL TTL `<= 300 detik`.
  - `NFR2-02`: Seluruh input form & payload Server Action divalidasi di server dengan **Zod**; URL eksternal wajib lolos whitelist skema `https://` atau `http://`.
  - `NFR2-03`: Private R2 bucket — akses file bukti hanya melalui presigned `GET` URL (`TTL <= 300s`) setelah cek otorisasi DAL.

### Fase 3 — Modul Inti: Event & Absensi + Tugas & Evaluasi

- **Fungsional:**
  - `F3-01`: **CRUD Event lengkap** (Create, Read, Edit, Delete/Archive) dengan pembatasan ketat: `admin` hanya boleh membuat/mengedit/menutup absensi untuk event **divisinya sendiri**, sedangkan event kategori `genbi` & `bi` hanya dikelola `super_user` (atau *flag* delegasi eksplisit).
  - `F3-02`: **Alur Absensi Berverifikasi:** Saat anggota mengirim absensi (`hadir`/`izin`/`sakit` + catatan + file bukti R2), status awal default **`pending`** (bukan `approved`). Poin hanya ditambahkan ke `POINT_LEDGER` saat manager memanggil **Approve**; bila status diubah dari `approved` ke `rejected`/`izin`/`sakit`, buat entri *reversal* negatif di `POINT_LEDGER` agar tidak ada kebocoran poin.
  - `F3-03`: Sediakan UI **Antrean Verifikasi Absensi** (menghubungkan kembali `verifyAttendance` yang sebelumnya *dead code*) lengkap dengan pratinjau bukti, alasan penolakan wajib saat `rejected`, filter status, dan aksi *bulk approve*.
  - `F3-04`: Pencegahan duplikasi absensi melalui `@@unique([eventId, userId])` & opsional **kode sesi event** (4–6 digit yang di-hash) untuk mengurangi absensi dari luar lokasi sebelum Fase 7.
  - `F3-05`: **CRUD Tugas lengkap** (Create, Edit, Delete/Archive) dengan validasi deadline, pembatasan target divisi untuk `admin`, dan pencegahan *double submission* / izin revisi sebelum deadline.
  - `F3-06`: **Penilaian Tugas** menggunakan delta berbasis `POINT_LEDGER` (bila skor diubah dari `12` ke `15`, catat selisih `+3` dengan `actorId` & timestamp).
- **Non-Fungsional:**
  - `NFR3-01`: Seluruh operasi perubahan poin dan status absensi/penilaian dibungkus dalam **database transaction (`prisma.$transaction`)** untuk mencegah *race condition*.
  - `NFR3-02`: Daftar event & tugas memakai pagination/cursor (`limit` default `20`) dengan waktu query *p95* `<= 250 ms`.

### Fase 4 — Modul Inti: Team Konten (Refaktor + Editorial Workflow)

- **Fungsional:**
  - `F4-01`: **Refaktor `ContentModule.tsx`** (dari `1.848` baris monolith) menjadi komponen modular di `src/components/modules/content/` (`ProjectCard`, `CreateTeamModal`, `BatchGeneratorModal`, `BriefModal`, `ReviewModal`, `FinalSubmitModal`, `ThemeModal`, `RevisionHistoryDrawer`).
  - `F4-02`: Pertahankan & sempurnakan **Batch Team Generator (*anchor-first round-robin*)** dengan validasi *transaction* saat menyimpan banyak tim sekaligus serta kemampuan edit/hapus anggota sebelum/sesudah dibuat.
  - `F4-03`: Tambahkan **Version Control (`CONTENT_REVISION`)**: setiap upload brief/revisi menyimpan versi baru (`v1`, `v2`, dst.) tanpa menimpa arsip versi sebelumnya.
  - `F4-04`: **Workflow Lock & Compliance Check:** Setelah `brief_acc` atau `completed`, brief/hasil **terkunci** (tidak dapat diedit tanpa manager membuka status revisi); wajibkan alasan tertulis (`feedback`) saat meminta `revision`; sediakan checklist opsional kepatuhan *brand/logo Bank Indonesia*; simpan `publishedUrl` (URL live IG/TikTok).
  - `F4-05`: Seluruh link (`refLink`, `contentLink`, `publishedUrl`) wajib tervalidasi `https://`/`http://` dan dirender dengan `rel="noopener noreferrer"`.
- **Non-Fungsional:**
  - `NFR4-01`: Tidak ada file komponen tunggal melebihi **`400` baris fisik** setelah refaktor.
  - `NFR4-02`: Pembagian poin saat `completeContentProject` bersifat **idempoten** (klik ganda tidak menggandakan reward anggota).

### Fase 5 — Dashboard, Leaderboard, Rapor PDF, Monitoring MSDM & Export

- **Fungsional:**
  - `F5-01`: Samakan aturan visibilitas `canViewUser` secara konsisten di Dashboard, Leaderboard, Rapor, dan Monitoring (Leaderboard menampilkan peringkat ringkas anonim/nama sesuai kebijakan BPH; detail aktivitas & rapor privat hanya untuk pemilik, `admin MSDM`, `super_user`, atau `admin` divisi terkait).
  - `F5-02`: Tambahkan **Milestone Badges** di samping Top 3 Podium & Top 10 Leaderboard (mis. *Rookie Active*, *Consistent Contributor*, *Top Performer*) sesuai best practice Anthology Engage.
  - `F5-03`: Perbaiki konsistensi warna desain `RaporModule` (`#00338D` / `#E31E24`, bukan `blue-700`), tambahkan verifikasi rekam jejak prestasi/kesibukan oleh `admin MSDM`/`super_user`, serta tanda tangan digital/nomor referensi rapor.
  - `F5-04`: Tambahkan fitur **Export CSV / Excel** (rekap kehadiran per event, rekap nilai tugas, dan rekap keaktifan seluruh anggota per periode) khusus `super_user` & `admin MSDM` (atau `admin` untuk divisinya).
  - `F5-05`: Sediakan halaman **Audit Log** (`super_user` only) untuk melacak perubahan role, verifikasi absensi, penilaian, penghapusan entitas, dan penyelesaian tim konten.
- **Non-Fungsional:**
  - `NFR5-01`: Ekspor CSV/Excel wajib aman dari *CSV Formula Injection* (sanitasi awalan `=`, `+`, `-`, `@`).
  - `NFR5-02`: Tampilan cetak rapor PDF rapi pada kertas A4 potret (1–2 halaman, tidak terpotong di tengah kartu aktivitas).

### Fase 6 (v1.1) — Notifikasi Otomatis (Email & WhatsApp)

- **Fungsional:**
  - `F6-01`: Preferensi notifikasi per pengguna (`email`, `whatsapp`) untuk 3 jenis pemicu: (a) pengingat deadline tugas & brief (`H-24 jam` dan `H-3 jam`), (b) status verifikasi absensi/prestasi (`approved`/`rejected`), dan (c) perubahan status Team Konten (`review_brief`, `revision`, `brief_acc`, `completed`).
  - `F6-02`: Integrasi penyedia **Email** (mis. Resend / SMTP resmi) dan **WhatsApp Gateway** (mis. Meta WhatsApp Cloud API atau gateway lokal dengan interface adaptor `NotificationChannel`).
  - `F6-03`: Penjadwalan otomatis via **Vercel Cron** (atau worker terjadwal) yang menulis antrean ke `NOTIFICATION_LOG` dengan `dedupeKey` unik agar pesan yang sama tidak terkirim dua kali.
  - `F6-04`: Panel ringkas bagi `super_user` untuk melihat riwayat status pengiriman (`sent`/`failed`) dan tombol *retry* untuk notifikasi gagal.
- **Non-Fungsional:**
  - `NFR6-01`: Proses kirim notifikasi bersifat *asynchronous/non-blocking* terhadap aksi utama user (kegagalan gateway WA tidak menggagalkan transaksi absensi/ACC brief).
  - `NFR6-02`: *Exponential backoff retry* maks `3x` untuk kegagalan jaringan sementara; nomor WhatsApp (`phoneWa`) tervalidasi format E.164 (`+62...`) dan hanya dapat diakses pengguna sendiri, `super_user`, serta job notifikasi.

### Fase 7 (v2.0 — Advanced, Perencanaan Saja) — Absensi Berbasis Geolocation (Geofencing)

> [!NOTE]
> Fase ini berstatus **Planning Only** untuk roadmap v2.0. Kolom skema (`latitude`, `longitude`, `geofenceRadiusM`, `geoDistanceM`, `geoAccuracyM`, `geoCheckStatus`) telah dicadangkan sebagai kolom *nullable* di ERD agar tidak membutuhkan migrasi besar saat dimulai.

- **Rencana Requirement Fungsional:**
  - `F7-01`: Admin/Super User dapat mengaktifkan `geofenceEnabled` pada event luring, memilih titik koordinat lokasi (peta/pin + input lat/lng), dan menentukan radius toleransi (default `100 m`, rentang `30–500 m`).
  - `F7-02`: Sebelum memanggil `navigator.geolocation.getCurrentPosition()`, tampilkan *consent notice* jelas tentang tujuan, cakupan waktu (*point-in-time* saat klik absen saja — **bukan** pelacakan latar belakang), dan masa simpan data.
  - `F7-03`: Validasi **`coords.accuracy`** (tolak pembacaan `> 75 m` dan minta user pindah ke area terbuka atau gunakan *fallback*), lalu hitung jarak **Haversine di server** dengan buffer toleransi drift GPS (`+10 m`).
  - `F7-04`: Mekanisme **fallback wajib** bila izin lokasi ditolak, perangkat tanpa GPS, atau acara di dalam gedung: user dapat mengirim absensi dengan **kode sesi/QR event + foto bukti** (masuk status `pending` untuk verifikasi manual).
  - `F7-05`: Kontrol anti-spoofing dasar: *idempotencyKey* anti double-tap, penandaan anomali jarak/akurasi tidak wajar, dan tampilan peta *flagging* hanya di panel verifikator (bukan publik).
- **Rencana Requirement Non-Fungsional & Privasi:**
  - `NFR7-01`: Memerlukan **HTTPS**; data koordinat mentah hanya dikirim ke endpoint validasi absensi dan **tidak** masuk analytics, log publik, atau URL query.
  - `NFR7-02`: **Minimisasi & Retensi Data (selaras prinsip W3C Geolocation & UU PDP No. 27/2022):** simpan hanya hasil klasifikasi (`inside`/`outside`/`low_accuracy`), `geoDistanceM`, dan `geoAccuracyM`; hapus otomatis koordinat mentah (jika sempat disimpan untuk audit sengketa) maksimal `30 hari` setelah event selesai.

### Rekomendasi Tambahan dari Riset (Opsional / Backlog v1.2+)

| Rekomendasi | Asal Benchmark | Nilai Tambah | Prioritas Saran |
|---|---|---|---|
| Registrasi mandiri + *approval* akun oleh MSDM (tanpa harus diinput satu-satu) | CampusGroups | Mengurangi beban BPH saat rekrutmen anggota angkatan baru | Should-have (v1.1/v1.2) |
| QR Code Check-in statis/rotating di lokasi acara (dikombinasi geofence v2.0) | run.events | Mempercepat antrean absen acara besar (250+ peserta seperti di Gedung Mandala) | Should-have (v1.2) |
| *Backup Approver* & SLA review brief otomatis | ClickUp Workflow | Mencegah bottleneck ACC saat Kadiv Medinkom berhalangan | Could-have (v1.2) |
| Arsip & *Showcase* publik portofolio konten GenBI Unsil di Landing Page | CampusGroups | Meningkatkan branding komunitas untuk calon pendaftar Beasiswa BI | Could-have (v2.0) |
| E-Certificate otomatis peserta event BI/GenBI | Anthology Engage | Menambah daya tarik partisipasi anggota | Could-have (v2.0) |

---

## 8. User Stories & Acceptance Criteria

### Fase 0 — Setup & Stabilitas
- **US-0.1:** Sebagai *developer*, saya ingin seluruh check statis (`tsc`, `eslint`, `build`, `test`) berjalan otomatis dan bersih di CI, agar regresi terdeteksi sebelum merge.
  - **AC:** `npx tsc --noEmit` → `0` error; `npm run lint` → `0` error, `0` warning; `npm run build` → `exit code 0` tanpa akses internet eksternal; workflow GitHub Actions aktif pada PR ke branch utama.

### Fase 1 — Autentikasi & Otorisasi
- **US-1.1:** Sebagai *anggota GenBI*, saya ingin login menggunakan NPM dan password saya, agar akun dan poin saya tidak dapat diakses pihak lain.
  - **AC:** Login NPM+password salah mengembalikan `401` dengan pesan generik tanpa membocorkan eksistensi NPM; `5` percobaan gagal beruntun memicu `429`; cookie sesi berstatus `HttpOnly`, `Secure` (prod), `SameSite=Lax`; akses `/portal` tanpa cookie di-redirect ke `/login` oleh `proxy.ts`.
- **US-1.2:** Sebagai *super_user*, saya ingin menonaktifkan akun pengurus demisioner atau mengubah role anggota, agar hak aksesnya langsung dicabut.
  - **AC:** Setelah `isActive = false`, seluruh baris `session` user tersebut dihapus di DB dan request berikutnya gagal `401` dalam `< 1 detik`; perubahan role tercatat di `AUDIT_LOG`.
- **US-1.3:** Sebagai *anggota*, saya ingin sistem menolak akses jika saya memanggil endpoint admin secara langsung.
  - **AC:** Memanggil Server Action/API `createEvent`, `verifyAttendance`, atau `updateUserRole` dengan sesi `anggota` selalu mengembalikan `403 Forbidden` (diverifikasi oleh automated negative-path test).

### Fase 2 — Data, Storage & Point Ledger
- **US-2.1:** Sebagai *anggota*, saya ingin mengunggah foto bukti kegiatan secara nyata dari ponsel, agar bukti tersimpan permanen dan dapat dilihat verifikator.
  - **AC:** Upload `JPEG`/`PNG`/`WEBP` `<= 5 MB` berhasil ke Cloudflare R2 via presigned PUT URL dan tersimpan di `UPLOAD_OBJECT` berstatus `verified`; file `> 5 MB` atau MIME terlarang (`.exe`, `.html`, `.svg`) ditolak dengan `400`; akses download hanya lewat presigned GET URL `<= 300 s`.
- **US-2.2:** Sebagai *anggota*, saya ingin melihat poin saya sesuai skala yang jelas dan tidak membingungkan.
  - **AC:** Seluruh angka poin pada Dashboard, Leaderboard, Rapor, dan Monitoring dihitung dari `POINT_LEDGER` periode aktif; skor ternormalisasi selalu dalam rentang `0–100` (tidak ada tampilan `111 / 100`).

### Fase 3 — Event, Absensi & Tugas
- **US-3.1:** Sebagai *admin bidang*, saya ingin memverifikasi daftar kehadiran anggota beserta fotonya, agar poin hanya diberikan kepada peserta yang valid.
  - **AC:** Absensi baru selalu berstatus `pending` (`+0` poin); saat diklik `Approve`, poin masuk ke `POINT_LEDGER` dalam transaksi atomik; saat status `approved` diubah menjadi `rejected`, muncul entri reversal `-points` di `POINT_LEDGER`; absensi ganda pada event yang sama ditolak oleh constraint DB (`409`).
- **US-3.2:** Sebagai *admin bidang*, saya ingin membuat, mengedit, dan menghapus tugas bidang saya serta menilai pengumpulan anggota.
  - **AC:** `admin` gagal (`403`) membuat tugas untuk divisi lain; skor penilaian selalu `0 <= score <= task.maxPoints`; mengubah skor dari `12` ke `15` hanya menambahkan delta `+3` ke `POINT_LEDGER`.

### Fase 4 — Team Konten
- **US-4.1:** Sebagai *admin Medinkom*, saya ingin membuat banyak tim sekaligus dengan pembagian merata anggota Medinkom sebagai *anchor*, lalu melacak setiap revisi brief hingga konten live.
  - **AC:** Batch generator membagi anggota `div-medinkom` merata *round-robin* ke tiap tim sebelum membagi anggota divisi lain; menekan `Minta Revisi` tanpa mengisi feedback ditolak (`400`); versi brief sebelumnya tetap terbaca di *Revision History*; setelah `brief_acc`, brief terkunci dan tidak dapat diubah tanpa *unlock/reopen* admin; `publishedUrl` tervalidasi `https://`.

### Fase 5 — Rapor, Monitoring & Export
- **US-5.1:** Sebagai *admin MSDM*, saya ingin mengekspor rekap keaktifan & kehadiran seluruh anggota ke CSV/Excel serta mencetak rapor PDF per anggota.
  - **AC:** Ekspor `.csv`/`.xlsx` selesai dalam `<= 3 detik` untuk `500` anggota dengan sanitasi formula injection; pratinjau cetak rapor pas pada kertas A4 potret tanpa elemen navigasi (`.no-print`).

### Fase 6 — Notifikasi Otomatis (v1.1)
- **US-6.1:** Sebagai *anggota*, saya ingin menerima pengingat deadline tugas/brief dan pemberitahuan hasil verifikasi melalui Email atau WhatsApp sesuai preferensi saya.
  - **AC:** Reminder `H-24 jam` terkirim 1 kali saja per user per task (`dedupeKey` unik); mematikan channel WA di preferensi menghentikan pengiriman WA pada siklus berikutnya; kegagalan gateway WA tidak menggagalkan penyimpanan verifikasi di DB.

### Fase 7 — Absensi Geolocation (v2.0 — Planning Only)
- **US-7.1:** Sebagai *panitia event luring*, saya ingin membatasi check-in dalam radius lokasi acara dengan fallback manual jika sinyal GPS lemah.
  - **AC:** Check-in di dalam `radius + 10 m` dengan `accuracy <= 75 m` ditandai `inside`; akurasi `> 75 m` atau izin ditolak menampilkan fallback kode sesi + foto bukti (`pending`); koordinat mentah dibersihkan otomatis `<= 30 hari` pasca-event.

---

## 9. Metrik Keberhasilan (KPI)

| Kategori | Metrik | Baseline (`a973f69`) | Target v1.0 | Target v1.1 |
|---|---|---:|---:|---:|
| **Teknis** | Skor Audit Kesiapan Produksi | `44.73 / 100` | `>= 85 / 100` | `>= 90 / 100` |
| **Teknis** | Error TypeScript / ESLint | `0` / `3 error, 5 warn` | `0` / `0` | `0` / `0` |
| **Teknis** | Cakupan Automated Test (Auth/RBAC/Poin) | `0%` | `>= 70%` | `>= 80%` |
| **Keamanan** | Lulus *Negative-Path Auth/RBAC Tests* | `0%` (auth simulasi) | `100%` | `100%` |
| **Performa** | Latency API/DAL *p95* (reads) | N/A (`localStorage`) | `<= 300 ms` | `<= 250 ms` |
| **Performa** | Keberhasilan Upload R2 | `0%` (dummy/Base64) | `>= 99%` | `>= 99.5%` |
| **Produk** | Aktivasi Anggota (login pertama 14 hari) | N/A | `>= 85%` | `>= 95%` |
| **Produk** | Penyelesaian Verifikasi Absensi `< 48 jam` | N/A (auto-approve) | `>= 90%` | `>= 95%` |
| **Produk** | Waktu Pembentukan Tim Konten (Batch) | Manual / lokal | `<= 2 menit` / angkatan | `<= 2 menit` |
| **Notifikasi** | *Delivery Rate* Reminder Email / WA | N/A | N/A | `>= 95%` |

---

## 10. Risiko, Asumsi & Ketergantungan

### 10.1 Risiko Utama & Mitigasi

| Risiko | Level | Dampak | Mitigasi |
|---|---|---|---|
| **Ketidakjelasan akhir DB/Storage (A2 vs A3)** | Sedang | Revisi config Prisma/storage di tengah sprint | Kunci ADR-001 di **Fase 0**; gunakan adaptor `StorageProvider` agar R2 ↔ Supabase Storage dapat ditukar tanpa ubah logika bisnis |
| **Kompatibilitas Better Auth & Prisma v7 pada Next.js 16** | Sedang | Konfigurasi `proxy.ts` / `prisma.config.ts` / *driver adapter* error saat build | Gunakan `export async function proxy()` (bukan `middleware.ts`), `prisma.config.ts`, `@prisma/adapter-pg`, dan `nextCookies()` di urutan terakhir; uji *smoke test* auth di Fase 1 |
| **Poin *edge runtime* Better Auth** | Rendah–Sedang | Validasi sesi penuh Better Auth memerlukan Node.js runtime | Jalankan pengecekan cookie optimistik saja di `proxy.ts`; validasi DB penuh di Node.js DAL / Route Handler / Server Action |
| **Biaya / Approval Meta WhatsApp API (v1.1)** | Sedang | Keterlambatan rilis notifikasi WA | Jadikan **Email** sebagai channel default yang langsung aktif; gunakan interface adaptor `NotificationChannel` agar WA dapat masuk via provider lokal/Meta setelah approval |
| **GPS Spoofing, Sinyal Indoor & Privasi Lokasi (v2.0)** | Tinggi | Salah tolak peserta sah atau risiko pelanggaran privasi | Wajibkan *consent banner*, batas akurasi + buffer `+10 m`, fallback kode sesi/foto manual, dan hapus koordinat mentah `<= 30 hari` |
| **Resistensi pengguna karena absensi tidak lagi *auto-approve*** | Sedang | Pengurus kewalahan memverifikasi ratusan absensi | Sediakan fitur *bulk approve*, filter status, dan opsional kode sesi event untuk menyaring peserta valid |
| **Ketiadaan internet saat `next build` (Google Fonts)** | Rendah | Gagal build di CI/offline | Self-host font via `next/font/local` pada Fase 0 |

### 10.2 Asumsi & Ketergantungan

- **Asumsi skala:** Jumlah anggota aktif per periode kepengurusan berkisar **50–300 mahasiswa** (dengan arsip historis hingga beberapa ribu pengguna/absensi dalam 3–5 tahun).
- **Asumsi perangkat:** Mayoritas anggota mengakses portal melalui **smartphone Android/iOS browser** saat acara luring; pengurus inti sering memakai laptop untuk monitoring & batch konten.
- **Ketergantungan eksternal:** Akun Vercel, database PostgreSQL (Supabase/Neon), bucket Cloudflare R2 (atau Supabase Storage), domain & HTTPS (syarat mutlak cookie `Secure` dan Geolocation API v2.0), serta daftar anggota awal (CSV NPM, Nama, Email, Prodi, Divisi, Role) dari BPH GenBI Unsil.

---

## 11. Timeline & Prioritas (MoSCoW)

Estimasi pengerjaan untuk **1 Full-Stack Developer** (atau tim kecil 2 developer, estimasi durasi dapat dipadatkan ~35–40%):

| Fase | Scope Utama | Prioritas | Estimasi | Ketergantungan |
|---|---|---|---|---|
| **Fase 0** | Setup Prisma v7, R2, CI, Fix 3 ESLint error, self-host fonts, lock ADR-001 | **Must-have** | Minggu 1 (`3–5 hari`) | Keputusan penyedia DB/Storage |
| **Fase 1** | Better Auth (NPM + password, RBAC), `proxy.ts`, DAL, hapus Role Switcher, CRUD/Import akun | **Must-have** | Minggu 2 (`5 hari`) | Fase 0 selesai |
| **Fase 2** | Migrasi seed ke Postgres, R2 presigned upload, `POINT_LEDGER`, kalender dinamis, fix mobile nav | **Must-have** | Minggu 3 (`5 hari`) | Fase 1 selesai |
| **Fase 3** | CRUD Event & Tugas, alur verifikasi absensi + *bulk approve*, transaksi poin atomik | **Must-have** | Minggu 4 (`5 hari`) | Fase 2 selesai |
| **Fase 4** | Refaktor `ContentModule`, version history revisi, lock pasca-ACC, URL whitelist, `publishedUrl` | **Must-have** | Minggu 5 (`4–5 hari`) | Fase 2 selesai |
| **Fase 5** | Konsistensi Dashboard/Leaderboard, Milestone Badge, Rapor PDF A4, Export CSV/Excel, Audit Log, Testing & UAT | **Must-have** | Minggu 6 (`5 hari`) | Fase 3 & 4 selesai |
| **Fase 6 (v1.1)** | Notifikasi otomatis Email & WhatsApp + Vercel Cron + retry log | **Should-have** | Minggu 7–8 (`5–7 hari`) | Rilis v1.0 + akun Email/WA Gateway |
| **Fase 7 (v2.0)** | Absensi berbasis Geolocation (*Planning Only* — geofencing Haversine, consent, fallback, retensi) | **Could-have (Future)** | Estimasi TBD (`1–2 minggu` saat dijadwalkan) | HTTPS prod + kebijakan privasi BPH |

---

## 12. Referensi Terverifikasi

1. **OWASP Next.js Security Cheat Sheet** — https://cheatsheetseries.owasp.org/cheatsheets/Nextjs_Security_Cheat_Sheet.html
2. **Next.js Official Docs — Authentication & Data Security** — https://nextjs.org/docs/app/guides/authentication & https://nextjs.org/docs/15/app/guides/data-security
3. **Better Auth Docs — Next.js Integration, Prisma Adapter, Username & Admin RBAC** — https://github.com/better-auth/better-auth/blob/main/docs/content/docs/integrations/next.mdx & https://github.com/better-auth/better-auth/blob/main/docs/content/docs/plugins/username.mdx
4. **Prisma ORM v7 Docs — `prisma.config.ts` & `@prisma/adapter-pg`** — https://github.com/prisma/web/blob/main/apps/docs/content/docs/guides/upgrade-prisma-orm/postgresql-incremental.mdx
5. **LogRocket (2026) — Best Auth Library for Next.js 16** — https://blog.logrocket.com/best-auth-library-nextjs-2026/
6. **Cloudflare R2 Docs — Presigned URLs** — https://developers.cloudflare.com/r2/api/s3/presigned-urls/
7. **CampusGroups (Ready Education) — Student Organization Management** — https://www.readyeducation.com/campusgroups/student-organization-management-software-campus-groups/
8. **Anthology Engage — Best Practices: Points Framework** — https://help.anthology.com/engage/en/best-practices--points.html
9. **Faryen & ClickUp — Social Media Content Approval Workflow** — https://www.faryen.com/resources/the-social-media-content-workflow-a-complete-guide-from-brief-to-publish/ & https://clickup.com/blog/social-media-workflow/
10. **run.events — Check-In Logs & Audit Trail** — https://run.events/features
11. **W3C Geolocation Specification & Privacy Considerations** — https://w3c.github.io/geolocation/
12. **Yeshbe — Geofenced Attendance Tracker Engineering Guide** — https://www.yeshbe.com/blog/build-a-geofenced-time-clock-and-attendance-tracker
13. **Website Resmi Universitas Siliwangi — Kerjasama Beasiswa GenBI & KPw BI Tasikmalaya** — https://unsil.ac.id/2024/02/20/universitas-siliwangi-lakukan-kerjasama-dengan-bank-indonesia-tasikmalaya-melalui-program-beasiswa-generasi-baru-indonesia/
14. **Bulletproof React — Project Structure & Unidirectional ESLint Import Boundaries** — https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md
15. **Feature-Sliced Design — Next.js App Router Architecture & Public API** — https://feature-sliced.design/blog/nextjs-app-router-guide
