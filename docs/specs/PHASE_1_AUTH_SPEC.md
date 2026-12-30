# Spesifikasi Teknis — Fase 1: Autentikasi, Scoped Multi-Role RBAC & Session Management

> **File Output:** `docs/specs/PHASE_1_AUTH_SPEC.md`
> **Rujukan:** [PRD.md](file:///D:/Developer/GENergy/docs/PRD.md) (`v1.1.0`) · [STRUCTURE_GUIDELINE.md](file:///D:/Developer/GENergy/docs/STRUCTURE_GUIDELINE.md) (`v1.0.0`)
> **Stack Terkunci:** **Next.js `16.5.3`** (`proxy.ts`) · **Better Auth** (`username` + `admin` + `nextCookies`) · **Prisma ORM v7** (`prisma.config.ts` + `@prisma/adapter-neon@7`) · **PostgreSQL (Neon DB — Pooled & Direct)**

---

# 1. Konteks & Visi Produk

## Tentang Aplikasi
**GENergy** adalah portal internal manajemen keaktifan dan kolaborasi anggota **GenBI Komisariat Universitas Siliwangi**. Pada audit baseline (`a973f69`), autentikasi masih sepenuhnya simulasi di `localStorage` (password tidak diverifikasi, `AUTH_KEY = "true"`, dan *Role Switcher* terbuka untuk semua user).

Fase 1 ini mengganti total sistem auth simulasi tersebut menjadi **autentikasi & otorisasi *production-grade*** menggunakan **Better Auth** + **Prisma ORM v7** + **Neon PostgreSQL**, termasuk dukungan **multiple scoped role (`UserRole`)** dengan *soft-revoke* (`revokedAt`) sehingga pengurus yang rangkap jabatan (mis. *Ketua Divisi MSDM* sekaligus *Anggota MSDM*) dapat menjalankan kedua perannya sekaligus — dan saat jabatan ketua berakhir, hanya akses ketua yang dicabut sementara akses anggotanya tetap aktif.

## Tujuan & Sasaran
- **`0`** celah *auth bypass*, *privilege escalation*, atau *role leakage* sebelum login.
- **`100%`** sesi tersimpan di PostgreSQL (opaque token di `HttpOnly` cookie, **revokasi instan** via hapus baris `Session`).
- **`100%`** endpoint, Server Action, dan data loader terproteksi melewati *server-only Data Access Layer (DAL)* yang membaca `UserRole` aktif (`revokedAt IS NULL`) pada periode berjalan.
- **Public sign-up dimatikan** (`disableSignUp: true`); pembuatan akun dilakukan terpusat oleh `super_user` (satuan atau import CSV).
- **Zero stale permission:** saat peran dicabut (*soft-revoke*), perubahan akses berlaku seketika tanpa menunggu cookie kadaluarsa.

## Target Pengguna (User Personas)

| Persona | Kombinasi `UserRole` Aktif | Peran Utama di Sistem |
|---|---|---|
| **BPH Inti (`super_user`)** | `SUPER_USER` (`divisionId: null`) + opsional `ANGGOTA` | Mengelola seluruh akun, penetapan/pencabutan `UserRole` (serah-terima jabatan), reset password, nonaktifkan akun, dan melihat `AuditLog` |
| **Admin Biro Medinkom** | `ADMIN` (`div-medinkom`) + `ANGGOTA` (`div-medinkom`) | Mengelola Team Konten lintas divisi **sekaligus** tetap bisa absensi & tugas sebagai anggota |
| **Admin Bidang MSDM** | `ADMIN` (`div-msdm`) + `ANGGOTA` (`div-msdm`) | Mengakses Monitoring Anggota lintas divisi & verifikasi prestasi **sekaligus** tetap berkewajiban absensi/tugas sebagai anggota |
| **Admin Bidang Lain** | `ADMIN` (`div-<bidang>`) + `ANGGOTA` (`div-<bidang>`) | Mengelola event/tugas/verifikasi divisinya sendiri **sekaligus** tetap mengakses fitur anggota |
| **Anggota** | `ANGGOTA` (`div-<bidang>`) | Login NPM + password, ubah password mandiri, logout, akses fitur anggota pribadi & tim kontennya |
| **Tamu / Belum Login** | *(tidak ada sesi)* | Hanya dapat mengakses `/` (Landing) dan `/login`; tidak dapat melihat data pribadi anggota mana pun |

---

# 2. Matriks Otorisasi & Hak Akses Fitur (RBAC)

Model otorisasi menggunakan **Role-Centric Scoped RBAC** (tabel `UserRole` dengan `role`, `divisionId`, `periodId`, `revokedAt`).

| Modul / Fitur | Deskripsi Singkat | Aktor yang Berhak Mengakses | Hak Akses / Scope | Route / Endpoint Scope |
|---|---|---|---|---|
| **Public Auth (Login)** | Login NPM + password | Tamu / Publik | `POST` kredensial (rate-limited `5 req/mnt`) | `/login`, `POST /api/auth/sign-in/username` |
| **Public Sign-Up** | Pendaftaran mandiri | **Tidak ada** | **Diblokir (`400 EMAIL_PASSWORD_SIGN_UP_DISABLED`)** | `POST /api/auth/sign-up/email` |
| **Session & Logout** | Cek sesi aktif & keluar (hapus row DB) | Semua user terautentikasi | Milik sendiri (`revoke` sesi sendiri) | `GET /api/auth/get-session`, `POST /api/auth/sign-out` |
| **Ubah Password Mandiri** | Ganti password akun sendiri (wajib bila `mustChangePassword`) | Semua user terautentikasi | Milik sendiri (`userId === session.user.id`) | `/settings`, `changePasswordAction` |
| **Portal Redirect Guard** | Optimistic redirect tanpa cookie | Semua | Redirect `/portal*`, `/events*`, `/tasks*`, `/content*`, `/rapor*`, `/monitoring*`, `/users*`, `/audit*`, `/settings*` → `/login` | `src/proxy.ts` |
| **Manajemen Akun** | List, tambah satuan, import CSV, edit divisi/prodi, nonaktifkan (`isActive`) | `SUPER_USER` | Full CRUD (soft-deactivate, bukan hard delete) | `/users`, `users.actions.ts` |
| **Reset Password Anggota** | Set password sementara + `mustChangePassword = true` + cabut sesi lama | `SUPER_USER` | Semua user non-self | `/users`, `resetUserPasswordAction` |
| **Assign / Revoke Role** | Tambah role baru atau *soft-revoke* (`revokedAt`) role lama + sinkronisasi `user.role` | `SUPER_USER` | Semua user; tidak boleh mencabut `SUPER_USER` terakhir dari dirinya sendiri | `/users`, `grantUserRoleAction`, `revokeUserRoleAction` |
| **Akses Fitur Anggota** | Absensi, tugas, konten tim sendiri, rapor pribadi | Semua user dengan baris `ANGGOTA` aktif | Milik sendiri & divisinya | `/portal`, `/events`, `/tasks`, `/content`, `/rapor` |
| **Akses Ketua Medinkom** | Kelola Team Konten lintas divisi | `SUPER_USER` atau `ADMIN` (`div-medinkom`) | Cross-division content management | `/content` |
| **Akses Ketua MSDM** | Monitoring Anggota & verifikasi prestasi lintas divisi | `SUPER_USER` atau `ADMIN` (`div-msdm`) | Cross-division monitoring & export | `/monitoring` |
| **Audit Log Autentikasi & Role** | Baca log `LOGIN_FAILED`, `USER_CREATED`, `ROLE_GRANTED`, `ROLE_REVOKED`, `PASSWORD_RESET` | `SUPER_USER` | Read-only (append-only DB) | `/audit`, `listAuditLogs` |

---

# 3. Breakdown Pekerjaan Teknis (Epic & Task)

## Konfigurasi Lingkungan (`.env`)
File `.env` (diabaikan oleh `.gitignore: .env*`) telah disiapkan dengan placeholder:
- `DATABASE_URL` — Neon **pooled** connection string (`-pooler`) untuk runtime app.
- `DATABASE_URL_UNPOOLED` — Neon **direct** connection string (tanpa `-pooler`) untuk `prisma.config.ts` (migrasi & Studio).
- `BETTER_AUTH_SECRET` — secret acak minimal `32` byte (`openssl rand -base64 32`).
- `BETTER_AUTH_URL` & `NEXT_PUBLIC_APP_URL` — `http://localhost:3000` (lokal) atau domain produksi Vercel.
- `BOOTSTRAP_SUPER_USER_*` — kredensial seed awal `super_user`.

> [!IMPORTANT]
> **Pin versi Prisma ke `@7`!** Per dokumentasi resmi Neon (Nov 2026), tag `latest` pada `prisma` mengarah ke prerelease Prisma 8. Gunakan:
> ```bash
> npm install better-auth @prisma/client@7 @prisma/adapter-neon@7 dotenv zod
> npm install -D prisma@7 tsx
> ```

---

### AUTH-01 - Database Foundation (Neon PostgreSQL + Prisma ORM v7)
- **Aktor Terkait**: Developer / Sistem
- **User Story**:
  > Sebagai *developer*, saya ingin fondasi database Neon PostgreSQL + Prisma ORM v7 terkonfigurasi dengan pemisahan koneksi *pooled* dan *direct*, sehingga migrasi dan query runtime stabil di lingkungan serverless Vercel.
- **Daftar Pekerjaan**:
  - [ ] **Backend & Database**:
    - Buat `prisma.config.ts` di root yang memuat `dotenv` (`.env.local`, `.env`) dan membaca `env("DATABASE_URL_UNPOOLED")` untuk CLI/migrasi.
    - Buat `prisma/schema.prisma` (`generator client { provider = "prisma-client", output = "../src/generated/prisma" }`, `datasource db { provider = "postgresql" }` **tanpa** `url` di schema).
    - Definisikan model Better Auth + domain inti auth:
      - `User` (`id`, `username @unique`, `displayUsername`, `email @unique`, `name`, `emailVerified`, `image`, `role` default `"anggota"`, `banned`, `banReason`, `banExpires`, `divisionId`, `prodi`, `isActive`, `mustChangePassword`)
      - `Session` (`id`, `userId`, `token @unique`, `expiresAt`, `ipAddress`, `userAgent`, `impersonatedBy`)
      - `Account` (`id`, `userId`, `accountId`, `providerId`, `password`, token fields)
      - `Verification` (`id`, `identifier`, `value`, `expiresAt`)
      - `Division` (`id`, `code @unique`, `name`)
      - `Period` (`id`, `label @unique`, `startDate`, `endDate`, `isActive`)
      - `UserRole` (`id`, `userId`, `role` enum `SUPER_USER | ADMIN | ANGGOTA`, `divisionId?`, `periodId`, `grantedById?`, `grantedAt`, `revokedAt?`, `revokedById?`)
      - `AuditLog` (`id`, `actorId?`, `action`, `entityType`, `entityId`, `metadata Json?`, `createdAt`)
    - Tambahkan **partial unique index** di file SQL migrasi (mencegah duplikasi grant aktif tanpa menghalangi riwayat *soft-revoke*):
      ```sql
      CREATE UNIQUE INDEX uq_active_user_role
        ON "UserRole" ("userId", "role", COALESCE("divisionId", '__GLOBAL__'), "periodId")
        WHERE "revokedAt" IS NULL;
      ```
    - Buat singleton `src/lib/prisma.ts` memakai `PrismaNeon({ connectionString: process.env.DATABASE_URL! })` dari `@prisma/adapter-neon` dan import `PrismaClient` dari `../generated/prisma/client`.
    - Buat `src/lib/env.ts` dengan validasi **Zod** (*fail-fast* bila env wajib kosong).
    - Buat `prisma/seed.ts` (menggunakan `auth.api.createUser` atau hash Better Auth) yang membuat `7` divisi (termasuk user di `div-msdm` & `div-branding`), periode aktif `2026/2027`, dan 1 `SUPER_USER` dari env `BOOTSTRAP_SUPER_USER_*`.
  - [ ] **Frontend & UI**: *(Tidak ada pada epic ini)*
- **Acceptance Criteria**:
  - `npx prisma generate` menghasilkan client di `src/generated/prisma/` tanpa error.
  - `npx prisma migrate dev` sukses di branch Neon DB memakai `DATABASE_URL_UNPOOLED` dan membuat partial unique index `uq_active_user_role`.
  - `npx tsx prisma/seed.ts` bersifat **idempoten** (aman dijalankan 2× berturut-turut tanpa duplikasi).

---

### AUTH-02 - Better Auth Server, Client & Route Handler Configuration
- **Aktor Terkait**: Sistem, Semua User Terautentikasi
- **User Story**:
  > Sebagai *pengguna GENergy*, saya ingin autentikasi NPM + password diproses secara aman di server dengan sesi cookie `HttpOnly`, sehingga kredensial dan sesi saya tidak dapat dipalsukan dari browser.
- **Daftar Pekerjaan**:
  - [ ] **Backend & Database**:
    - Buat `src/lib/auth.ts`:
      - `database: prismaAdapter(prisma, { provider: "postgresql" })`
      - `emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 8 }`
      - `user.additionalFields`: `divisionId`, `prodi`, `isActive`, `mustChangePassword` — **semua diset `input: false`** agar client tidak bisa memodifikasi field otorisasi.
      - `session`: expiry wajar (mis. `7` hari), cookie `HttpOnly`, `SameSite=Lax`, `Secure` di production.
      - `plugins`: `[username(), admin({ defaultRole: "anggota", adminRoles: ["super_user", "admin"] }), nextCookies()]` (`nextCookies()` **wajib paling akhir**).
      - Rate limiting pada endpoint sign-in (`5` percobaan gagal / menit per IP+username).
      - Hook/cek tambahan: tolak login bila `user.isActive === false`.
    - Buat `src/lib/auth-client.ts` (`createAuthClient` + `usernameClient()` + `adminClient()`).
    - Mount handler di `src/app/api/auth/[...all]/route.ts` menggunakan `toNextJsHandler(auth)`.
  - [ ] **Frontend & UI**: *(Digunakan oleh AUTH-04)*
- **Acceptance Criteria**:
  - `POST /api/auth/sign-up/email` selalu mengembalikan `400 EMAIL_PASSWORD_SIGN_UP_DISABLED`.
  - `POST /api/auth/sign-in/username` dengan password salah mengembalikan `401` generik tanpa membocorkan apakah NPM terdaftar.
  - Login berhasil mengembalikan cookie sesi `HttpOnly`, membuat baris di tabel `Session`, dan dapat dibaca oleh `auth.api.getSession({ headers })`.
  - Akun dengan `isActive = false` tidak dapat membuat sesi baru.

---

### AUTH-03 - Server-Only DAL (`auth-guard.ts`), `proxy.ts` & Multi-Role Helpers
- **Aktor Terkait**: Sistem, Semua Persona
- **User Story**:
  > Sebagai *sistem*, saya ingin memeriksa seluruh `UserRole` aktif milik user dari database pada setiap request terproteksi, sehingga pengurus rangkap jabatan bisa mengakses semua fitur perannya dan pencabutan peran berlaku seketika.
- **Daftar Pekerjaan**:
  - [ ] **Backend & Database**:
    - Buat `src/proxy.ts` (Next.js 16 `export async function proxy(req: NextRequest)`) untuk redirect optimistik dari `/portal`, `/events`, `/tasks`, `/content`, `/rapor`, `/monitoring`, `/users`, `/audit`, `/settings` ke `/login` bila cookie sesi tidak ada (tanpa query DB).
    - Buat `src/lib/auth-guard.ts` (`import "server-only"`, dibungkus React `cache()` per request):
      - `getCurrentSession()`: validasi sesi via `auth.api.getSession`, pastikan `isActive === true`, muat `activePeriod` dan semua baris `UserRole` dengan `revokedAt: null` pada periode aktif → kembalikan `SessionUserDTO` minimal (tanpa `password`).
      - `requireSession()`: redirect `/login` (RSC) atau throw `UnauthorizedError` (Action/API) jika tidak login; paksa redirect `/settings` bila `mustChangePassword === true`.
      - `requireSuperUser()`, `requireRole(role, divisionId?)`.
    - Buat `src/lib/permissions.ts` (murni, mudah di-unit-test) menerima `activeRoles: UserRoleDTO[]`:
      - `isSuperUser(roles)`
      - `hasMemberRole(roles)` *(selalu `true` jika ada baris `ANGGOTA` aktif — termasuk Raihan saat jadi Ketua MSDM!)*
      - `canManageContent(roles)` (`SUPER_USER` atau `ADMIN` pada `div-medinkom`)
      - `canMonitorMembers(roles)` (`SUPER_USER` atau `ADMIN` pada `div-msdm`)
      - `canManageDivision(roles, divisionId)` (`SUPER_USER` atau `ADMIN` pada `divisionId`)
  - [ ] **Frontend & UI**: *(Tidak ada)*
- **Acceptance Criteria**:
  - Akses langsung `/portal` tanpa cookie di-redirect ke `/login` oleh `src/proxy.ts`.
  - User *Raihan* dengan 2 baris aktif (`ADMIN div-msdm` + `ANGGOTA div-msdm`) lolos **baik** `canMonitorMembers` **maupun** `hasMemberRole`.
  - Setelah baris `ADMIN div-msdm` milik Raihan diisi `revokedAt`, request berikutnya langsung menghasilkan `canMonitorMembers === false` (`403`), sementara `hasMemberRole === true` tetap aktif.

---

### AUTH-04 - UI Login (3D ID Card Aman), Logout & Ubah Password
- **Aktor Terkait**: Tamu, Semua User Terautentikasi
- **User Story**:
  > Sebagai *anggota GenBI*, saya ingin login dengan NPM dan password melalui halaman 3D ID Card yang tetap menarik tanpa membocorkan data anggota lain, lalu dapat mengganti password dan logout dari perangkat desktop maupun mobile.
- **Daftar Pekerjaan**:
  - [ ] **Backend & Database**:
    - Buat `src/features/auth/schemas/auth.schema.ts` (`loginSchema`, `changePasswordSchema`).
    - Buat `src/features/auth/actions/auth.actions.ts` (`"use server"`): `changePasswordAction` (verifikasi password lama, update password, set `mustChangePassword = false`, catat `AuditLog`).
  - [ ] **Frontend & UI**:
    - Pindahkan & sesuaikan `src/features/auth/components/LoginView.tsx` + `InteractiveIdCard.tsx`:
      - Sebelum login berhasil, ID Card **selalu** menampilkan placeholder `"GenBIers"` / `"UNSIL"` (hapus lookup `state.users` di client agar NPM/nama/divisi user lain tidak bocor!).
      - Panggil `authClient.signIn.username({ username: npm, password })`.
      - Tangani state loading, error generik (`401`), dan *rate limit* (`429`).
    - Buat `LogoutButton.tsx` (memanggil `authClient.signOut()` + redirect `/login`) dan pasang di **DesktopSidebar** maupun **MobileMoreDrawer**.
    - Buat halaman `src/app/(portal)/settings/page.tsx` dengan `ChangePasswordForm.tsx` (menampilkan banner wajib ganti password jika `mustChangePassword === true`).
    - **Hapus dropdown *Role Switcher* demo** dari sidebar produksi dan hapus penggunaan `AUTH_KEY` dari `localStorage`.
- **Acceptance Criteria**:
  - Mengetik NPM terdaftar di form `/login` **tidak** memunculkan nama/divisi/prodi pemilik NPM sebelum password benar.
  - Tombol Logout berfungsi di viewport desktop (`>= md`) dan mobile (`< md`), dan sesi benar-benar terhapus dari tabel `Session` di Neon DB.
  - User dengan `mustChangePassword = true` diarahkan ke `/settings` sampai password berhasil diperbarui.

---

### AUTH-05 - Manajemen Akun, Grant/Revoke Multi-Role & Audit Log (`super_user`)
- **Aktor Terkait**: `SUPER_USER` (BPH Inti)
- **User Story**:
  > Sebagai *BPH Inti (`super_user`)*, saya ingin membuat akun anggota (satuan/CSV), menetapkan atau mencabut jabatan (*soft-revoke* `UserRole`), mereset password, dan melihat log perubahan, agar serah-terima jabatan aman dan terlacak.
- **Daftar Pekerjaan**:
  - [ ] **Backend & Database**:
    - Buat `src/features/users/schemas/user.schema.ts` (`createUserSchema`, `csvImportSchema`, `grantRoleSchema`, `revokeRoleSchema`).
    - Buat `src/features/users/queries/user.queries.ts` (`import "server-only"`): `listUsersWithActiveRoles`, `listAuditLogs`.
    - Buat `src/features/users/actions/user.actions.ts` (`"use server"`):
      - `createUserAction`: buat user via `auth.api.createUser` + grant `ANGGOTA` default di `UserRole` + `AuditLog`.
      - `importUsersCsvAction`: validasi batch Zod, skip/report baris NPM duplikat, transaksi atomic per chunk.
      - `grantUserRoleAction`: insert `UserRole` baru + sinkronisasi `user.role` ringkasan + `AuditLog`.
      - `revokeUserRoleAction`: set `revokedAt = new Date()`, `revokedById` (larang cabut `SUPER_USER` terakhir) + sinkronisasi `user.role` + panggil `auth.api.revokeUserSessions` bila hak administratif dicabut + `AuditLog`.
      - `toggleUserActiveAction` & `resetUserPasswordAction`: update status/password + `revokeUserSessions` + `AuditLog`.
  - [ ] **Frontend & UI**:
    - Buat `src/app/(portal)/users/page.tsx` + `src/features/users/components/{UsersTable,CreateUserModal,ImportUsersCsvModal,ManageRolesModal}.tsx` (menggunakan primitif shadcn/ui dengan palet GENergy `globals.css`).
    - `ManageRolesModal` menampilkan daftar role aktif sebagai badge yang dapat dicabut (*Revoke*) + form tambah role baru (Role + Divisi) + riwayat role yang sudah dicabut (*History*).
    - Buat `src/app/(portal)/audit/page.tsx` untuk meninjau `AuditLog` (filter aksi & tanggal).
- **Acceptance Criteria**:
  - `grantUserRoleAction` menolak duplikasi role aktif yang sama (dijaga oleh `uq_active_user_role`).
  - `revokeUserRoleAction` tidak menghapus baris lama (`revokedAt` terisi), mencatat `ROLE_REVOKED` di `AuditLog`, dan mencabut sesi user jika role `ADMIN`/`SUPER_USER` dicabut.
  - Non-`SUPER_USER` (`ADMIN` maupun `ANGGOTA`) menerima `403 Forbidden` saat memanggil seluruh aksi di `user.actions.ts` atau mengakses `/users` dan `/audit`.

---

# 4. Dependency, Urutan Pengerjaan & Risiko

## Urutan Eksekusi
```text
AUTH-01 (Neon DB + Prisma v7 + Schema + Partial Index + Seed)
   │
   ▼
AUTH-02 (Better Auth Config + Route Handler /api/auth/[...all])
   │
   ▼
AUTH-03 (src/proxy.ts + DAL auth-guard.ts + Multi-Role permissions.ts)
   │
   ├──► AUTH-04 (UI Login 3D aman, Logout desktop+mobile, Ubah Password, hapus Role Switcher)
   │
   └──► AUTH-05 (UI Manajemen Akun, Grant/Revoke Multi-Role, Import CSV, Audit Log)
```

## Blokir & Dependensi
- **Prasyarat eksternal:** User mengisi `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, dan `BETTER_AUTH_SECRET` pada file [`.env`](file:///D:/Developer/GENergy/.env) dari dashboard Neon DB.
- **Urutan wajib:** `AUTH-01` harus lulus `migrate dev` & `seed` sebelum `AUTH-02` dapat dijalankan; `AUTH-03` menjadi prasyarat seluruh modul bisnis Fase 2–5 (`events`, `tasks`, `content`, `rapor`, `monitoring`).

## Potensi Risiko Teknis & Mitigasi
| Risiko | Dampak | Mitigasi |
|---|---|---|
| Ter-install Prisma 8 prerelease karena tag `latest` | Konfigurasi `prisma.config.ts` / adapter tidak cocok | Pin eksplisit `@prisma/client@7`, `@prisma/adapter-neon@7`, dan `prisma@7` |
| Menjalankan migrasi melalui pooled URL Neon (`-pooler`) | Error *prepared statement / session* di PgBouncer | Pisahkan `DATABASE_URL` (runtime pooled) vs `DATABASE_URL_UNPOOLED` (`prisma.config.ts` direct) |
| Partial unique index `uq_active_user_role` tidak otomatis dari `schema.prisma` | Risiko role ganda aktif saat grant paralel | Tambahkan SQL `CREATE UNIQUE INDEX ... WHERE "revokedAt" IS NULL` secara eksplisit di file migrasi Prisma |
| `nextCookies()` bukan plugin terakhir di `betterAuth({ plugins: [...] })` | Cookie sesi gagal terset saat dipanggil dari Server Action | Selalu tempatkan `nextCookies()` di indeks terakhir array `plugins` |
| User kehilangan akses *stale* saat serah-terima jabatan | Mantan ketua masih bisa mengakses data admin | Selalu baca `UserRole` aktif (`revokedAt IS NULL`) di DAL + panggil `revokeUserSessions` saat *revoke* `ADMIN`/`SUPER_USER` |
| Kebocoran field sensitif di `additionalFields` | Client mengirim `role` / `isActive` lewat endpoint update | Wajib set `input: false` pada `divisionId`, `isActive`, `mustChangePassword`, dan `role` |

---

## Referensi Resmi
- **Neon Docs — Connect from Prisma ORM v7 to Neon:** https://neon.com/docs/guides/prisma
- **Prisma ORM v7 Docs — Pooled vs Direct Connections:** https://www.prisma.io/docs/orm/v7/prisma-client/setup-and-configuration/databases-connections
- **Better Auth Docs — Username, Admin, Additional Fields & Next.js Integration:** https://github.com/better-auth/better-auth/blob/main/docs/content/docs/integrations/next.mdx & https://github.com/better-auth/better-auth/blob/main/docs/content/docs/concepts/database.mdx
- **OWASP Next.js Security Cheat Sheet:** https://cheatsheetseries.owasp.org/cheatsheets/Nextjs_Security_Cheat_Sheet.html
