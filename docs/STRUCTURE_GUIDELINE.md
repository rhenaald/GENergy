# GENergy — Feature-Based Structure Guideline

| Field | Detail |
|---|---|
| **Rujukan Utama** | [PRD.md](file:///D:/Developer/GENergy/docs/PRD.md) (`v1.1.0`, Section 6) |
| **Versi Guideline** | `v1.0.0` |
| **Tanggal** | 29 Desember 2026 |
| **Stack** | Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, TypeScript `5`, Tailwind CSS `4.3.3`, Better Auth, Prisma ORM v7, Cloudflare R2, ESLint `10` |
| **Tujuan** | Menjadi acuan tunggal (*single source of truth*) saat membuat file, folder, fitur baru, maupun memigrasi kode existing agar struktur proyek tetap konsisten, aman, dan mudah dirawat. |

---

## 1. Prinsip Arsitektur

1. **Feature-Based Encapsulation:** Semua kode yang spesifik terhadap suatu domain bisnis berada di dalam `src/features/<nama-fitur>/`, bukan tersebar di folder datar (`components/modules/`, `utils/`, dll).
2. **Thin Routing Layer (`src/app/`):** Folder `src/app/` hanya bertugas mendefinisikan *route*, `layout`, `loading`, `error`, dan *Route Handler*. Logika bisnis, query database, serta komponen besar **dilarang** ditulis langsung di `page.tsx` atau `route.ts`.
3. **Unidirectional Dependency Flow:** Aliran impor hanya boleh bergerak satu arah:
   ```text
   shared (src/components/ui, src/lib, src/types)
        └──► src/features/*
                └──► src/components/layout & src/app/*
   ```
4. **Pemisahan Tegas Server vs Client Boundary (Next.js 16):**
   - Setiap modul yang mengakses DB, *secret*, atau sesi server **wajib** memuat `import "server-only"`.
   - **Jangan** mencampur ekspor komponen client dan query `server-only` di dalam satu barrel `index.ts`. Gunakan `index.ts` (client-safe) dan `server.ts` (server-only) bila fitur membutuhkan barrel export.
5. **No Empty Folders & No Premature Abstraction:** Buat sub-folder di dalam sebuah fitur hanya jika memang sudah memiliki file. Kode yang baru dipakai 1 fitur tetap tinggal di fitur tersebut sampai benar-benar dipakai `>= 2` fitur.

---

## 2. Decision Tree: Di Mana File Baru Harus Diletakkan?

Gunakan alur berikut setiap kali hendak membuat file baru:

1. **Apakah file ini mengatur URL halaman, layout, atau HTTP endpoint?**
   - Ya → `src/app/...` (`page.tsx`, `layout.tsx`, `route.ts`, `loading.tsx`, `error.tsx`).
   - Tidak → lanjut ke #2.
2. **Apakah file ini adalah *optimistic redirect* sebelum halaman dirender?**
   - Ya → `src/proxy.ts` (Next.js 16, **bukan** `middleware.ts`).
   - Tidak → lanjut ke #3.
3. **Apakah file ini dipakai khusus oleh 1 domain bisnis (mis. `events`, `tasks`, `content`)?**
   - Ya → `src/features/<nama-fitur>/<sub-folder>/` (lihat Bagian 4).
   - Tidak → lanjut ke #4.
4. **Apakah file ini komponen kerangka navigasi aplikasi (Sidebar, BottomNav, Header, AppShell)?**
   - Ya → `src/components/layout/`.
   - Tidak → lanjut ke #5.
5. **Apakah file ini komponen UI netral/primitif tanpa logika bisnis (Modal, Badge, Button, AnimatedNumber, FileUploader)?**
   - Ya → `src/components/ui/`.
   - Tidak → lanjut ke #6.
6. **Apakah file ini klien infrastruktur (Prisma, Better Auth, R2, Email/WA), helper murni lintas fitur, atau validasi `env`?**
   - Ya → `src/lib/`.
   - Tidak → lanjut ke #7.
7. **Apakah file ini enum / tipe ringan lintas fitur?**
   - Ya → `src/types/shared.ts`.
   - Jika pengujian → `tests/{unit,integration,e2e}/`.

---

## 3. Peta Tanggung Jawab Folder Tingkat Atas

| Path | Boleh Berisi | Dilarang Berisi |
|---|---|---|
| `src/app/` | Route group `(auth)`, `(portal)`, `page.tsx`, `layout.tsx`, `api/**/route.ts`, `globals.css` | Query Prisma langsung, validasi form kompleks, komponen UI > 100 baris |
| `src/proxy.ts` | Pengecekan cookie sesi optimistik & redirect `/portal/*` → `/login` | Query database penuh atau satu-satunya lapis otorisasi |
| `src/features/<nama>/` | Komponen fitur, `actions/`, `queries/` (DAL), `schemas/`, `utils/`, `services/`, `data/`, `index.ts`, `server.ts` | *Deep import* ke internal fitur lain |
| `src/components/layout/` | `AppShell`, `DesktopSidebar`, `ContextHeader`, `MobileBottomNav`, `MobileMoreDrawer` | Logika CRUD atau query DB langsung |
| `src/components/ui/` | Komponen UI generik & reusable (`ResponsiveModal`, `CommandPalette`, `AnimatedNumber`, dll) | Import dari `src/features/*` atau istilah domain GenBI spesifik |
| `src/lib/` | `prisma.ts`, `auth.ts`, `auth-client.ts`, `permissions.ts`, `points.ts`, `audit.ts`, `env.ts`, `storage/`, `notifications/`, `dates.ts`, `url.ts`, `cn.ts` | Import dari `src/features/*`, `src/app/*`, atau JSX komponen |
| `src/types/` | `shared.ts` (enum & DTO ringan lintas fitur) | Duplikasi manual model penuh Prisma |
| `prisma/` | `schema.prisma`, `migrations/`, `seed.ts` | Kode runtime aplikasi Next.js |
| `public/` | `fonts/` (self-hosted `next/font/local`), `images/` (WebP/terkompresi) | File SVG sisa template (`next.svg`, `vercel.svg`, dll) |
| `tests/` | `unit/`, `integration/`, `e2e/` | File produksi |
| `docs/` | `PRD.md`, `STRUCTURE_GUIDELINE.md`, `specs/PHASE_X_SPEC.md` | Catatan acak tanpa penamaan jelas |

### Daftar Resmi Fitur (`src/features/`)
Sesuai [PRD.md](file:///D:/Developer/GENergy/docs/PRD.md) dan kesepakatan migrasi bertahap, daftar fitur yang diizinkan pada v1.0–v2.0:
`landing` · `auth` · `portal` · `users` · `dashboard` · `events` · `tasks` · `content` · `rapor` · `monitoring` · `notifications` *(v1.1)*

> - `portal` digunakan selama migrasi bertahap untuk membungkus shell navigasi & workspace utama `/portal` (sebelum/selama transisi ke multi-route App Router & `src/components/layout/`).
> - Penambahan folder fitur baru di luar daftar ini wajib disetujui saat *code review* dan dicatat di PRD.

---

## 4. Anatomi Standar Satu Folder Fitur

```text
src/features/<nama-fitur>/
├── view/                 # Komposisi halaman utama fitur / Route View (<Nama>View.tsx)
├── components/           # UI spesifik fitur (1 komponen utama = 1 file PascalCase.tsx)
├── hooks/                # [Opsional] Custom hook khusus fitur (use-<nama>.ts)
├── actions/              # Server Actions ('use server') tipis -> panggil DAL + Zod
├── queries/              # Data Access Layer ('server-only') -> auth check + Prisma + DTO
├── schemas/              # Skema validasi Zod (dipakai bersama oleh form & server action)
├── types/                # [Opsional] Tipe TypeScript lokal khusus fitur (<nama>.types.ts)
├── utils/                # Fungsi murni spesifik fitur (mudah di-unit-test)
├── services/             # [Opsional] Orkestrasi kompleks / worker (mis. notifications dispatcher)
├── data/                 # [Opsional] Konten statis khusus fitur (mis. landing)
├── index.ts              # Public API CLIENT-SAFE (hanya export view/component/schema/type/util netral)
└── server.ts             # [Opsional] Public API SERVER-ONLY (hanya export queries & actions)
```

> **Aturan penting `index.ts` vs `server.ts`:**
> - File Client Component (`"use client"`) **hanya** boleh mengimpor dari `@/features/<fitur>` (`index.ts`), `schemas/`, atau `actions/` (`"use server"`).
> - File Server Component (`page.tsx`), Route Handler (`route.ts`), dan Server Action boleh mengimpor dari `@/features/<fitur>/server`.
> - **Jangan pernah** menulis `export * from "./queries/..."` di dalam `index.ts`.

---

## 5. Konvensi Penamaan

| Jenis Item | Format | Contoh Benar | Contoh Salah |
|---|---|---|---|
| Folder fitur & sub-folder | `kebab-case` | `src/features/content/`, `components/` | `src/features/ContentModule/` |
| File view halaman fitur | `<Nama>View.tsx` | `LandingView.tsx`, `PortalView.tsx` | `index.tsx`, `page.tsx` |
| File komponen React | `PascalCase.tsx` | `ProjectCard.tsx`, `BriefModal.tsx` | `project-card.tsx`, `briefModal.tsx` |
| File modal / form | `<Nama>Modal.tsx` / `<Nama>Form.tsx` | `EventFormModal.tsx`, `LoginForm.tsx` | `Modal1.tsx`, `Form.tsx` |
| File Server Action | `kebab-case.actions.ts` | `event.actions.ts`, `content.actions.ts` | `actions.tsx`, `submit.ts` |
| Nama fungsi Server Action | Verb + Noun (`camelCase`) | `createEvent`, `verifyAttendance`, `submitBrief` | `handleEvent`, `doSubmit` |
| File Query / DAL | `kebab-case.queries.ts` | `event.queries.ts`, `monitoring.queries.ts` | `getEvents.ts`, `db.ts` |
| Nama fungsi Query | `get` / `list` / `require` | `getMemberRapor`, `listEvents`, `requireRole` | `fetchAll`, `data` |
| File Schema Zod | `kebab-case.schema.ts` | `event.schema.ts`, `attendance.schema.ts` | `validation.ts` |
| File Tipe lokal fitur | `kebab-case.types.ts` | `landing.types.ts`, `portal.types.ts` | `interfaces.ts` |
| File Util / Helper | `kebab-case.ts` | `team-distribution.ts`, `donut-segments.ts` | `helper.ts`, `misc.ts` |
| Custom Hook | `use-<nama>.ts` (`useNama`) | `use-debounce.ts` → `useDebounce` | `debounceHook.ts` |
| Route Handler | `route.ts` | `src/app/api/uploads/presign/route.ts` | `presign.ts` |
| Unit / Integration Test | `<nama>.test.ts` | `tests/unit/haversine.test.ts` | `test_haversine.ts` |
| E2E Test | `<alur>.spec.ts` | `tests/e2e/attendance-flow.spec.ts` | `attendance.e2e.tsx` |
| Model Prisma / Tabel | `PascalCase` (model) | `model ContentRevision { ... }` | `model content_rev` |

---

## 6. Batas Ukuran & Standar Struktur File

| Jenis File | Batas Maksimal | Tindakan Jika Terlewati |
|---|---|---|
| `src/app/**/page.tsx` | `<= 100` baris | Pindahkan komposisi UI ke `features/<nama>/view/` & `components/` |
| View fitur (`view/*.tsx`) | `<= 400` baris | Orkestrasi tipis; pecah section/panel ke `components/` |
| Komponen UI (`components/*.tsx`) | **`<= 400` baris** | Pecah modal, kartu, atau tab menjadi file komponen terpisah |
| File `actions/` & `queries/` | `<= 300` baris | Pisahkan per sub-domain (mis. `event.queries.ts` & `attendance.queries.ts`) |
| Fungsi tunggal | `<= 80` baris | Ekstrak helper murni ke `utils/` |
| Barrel `index.ts` / `server.ts` | `<= 40` baris | Ekspor simbol publik yang dibutuhkan saja (hindari `export *`) |

*(Target refaktor utama dari audit baseline: `ContentModule.tsx` `1.848` baris fisik → `~9` file masing-masing `<= 320` baris.)*

---

## 7. Template Standar per Lapisan

### 7.1 Route Page (`src/app/(portal)/events/page.tsx`)

```tsx
import { requireSession } from "@/lib/auth-guard";
import { EventBoard } from "@/features/events";
import { listEvents } from "@/features/events/server";

export default async function EventsPage() {
  const session = await requireSession();
  const events = await listEvents({ user: session.user });

  return <EventBoard initialEvents={events} currentUser={session.user} />;
}
```

### 7.2 Schema Zod (`src/features/events/schemas/event.schema.ts`)

```ts
import { z } from "zod";

export const createEventSchema = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().max(1000).default(""),
  category: z.enum(["bidang", "genbi", "bi"]),
  divisionId: z.string().cuid().optional(),
  eventDate: z.coerce.date(),
  location: z.string().trim().min(2).max(200),
  pointsReward: z.coerce.number().int().min(1).max(50),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
```

### 7.3 DAL Query (`src/features/events/queries/event.queries.ts`)

```ts
import "server-only";
import { prisma } from "@/lib/prisma";
import type { SessionUserDTO } from "@/types/shared";

export async function listEvents({ user }: { user: SessionUserDTO }) {
  return prisma.event.findMany({
    where:
      user.role === "super_user"
        ? {}
        : {
            OR: [
              { category: { in: ["bi", "genbi"] } },
              { divisionId: user.divisionId },
            ],
          },
    orderBy: [{ attendanceOpen: "desc" }, { eventDate: "desc" }],
    select: {
      id: true,
      title: true,
      category: true,
      divisionId: true,
      eventDate: true,
      location: true,
      attendanceOpen: true,
      pointsReward: true,
    },
  });
}
```

### 7.4 Server Action (`src/features/events/actions/event.actions.ts`)

```ts
"use server";
import "server-only";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth-guard";
import { canCreateEvent } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { createEventSchema } from "../schemas/event.schema";

export async function createEventAction(rawInput: unknown) {
  const session = await requireSession();
  const input = createEventSchema.parse(rawInput);

  if (!canCreateEvent(session.user, input.category, input.divisionId)) {
    return { ok: false as const, error: "Akses ditolak." };
  }

  const event = await prisma.event.create({
    data: { ...input, createdById: session.user.id, periodId: session.activePeriodId },
  });

  revalidatePath("/events");
  return { ok: true as const, id: event.id };
}
```

### 7.5 Barrel Export Client-Safe vs Server-Only

```ts
// src/features/events/index.ts (CLIENT-SAFE — aman diimpor oleh "use client")
export { EventBoard } from "./components/EventBoard";
export { EventCard } from "./components/EventCard";
export { createEventSchema, type CreateEventInput } from "./schemas/event.schema";
```

```ts
// src/features/events/server.ts (SERVER-ONLY — hanya untuk RSC / Route Handler / Action)
import "server-only";
export { listEvents, listPendingAttendances } from "./queries/event.queries";
export { createEventAction, verifyAttendanceAction } from "./actions/event.actions";
```

### 7.6 Route Handler API (`src/app/api/uploads/presign/route.ts`)

- Cek sesi via Better Auth **di baris pertama**.
- Validasi payload dengan Zod (nama file, MIME whitelist, ukuran maksimum).
- Lakukan operasi inti lewat helper `src/lib/storage/r2.ts`.
- Kembalikan HTTP status yang tepat (`400`, `401`, `403`, `429`, `200`).

---

## 8. Penegakan Aturan *Import Boundary* di ESLint

Karena `eslint-config-next@16.5.3` di proyek ini **sudah membundel** `eslint-plugin-import` (`^2.32.0`) dan `eslint-import-resolver-typescript` (`^3.5.2`), aturan *boundary* dapat ditegakkan langsung di `eslint.config.mjs` **tanpa install paket tambahan**.

```js
// eslint.config.mjs (tambahan untuk Fase 0 / diaktifkan bertahap: "warn" -> "error")
import { readdirSync, existsSync } from "node:fs";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const featuresDir = "./src/features";
const features = existsSync(featuresDir)
  ? readdirSync(featuresDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
  : [];

const boundaryZones = [
  // 1. Larang cross-feature import langsung (kecuali via app/ composition)
  ...features.map((name) => ({
    target: `./src/features/${name}`,
    from: "./src/features",
    except: [`./${name}`],
    message:
      "Fitur tidak boleh mengimpor internal fitur lain. Pindahkan kode bersama ke src/components/ui atau src/lib, atau komposisikan di src/app.",
  })),
  // 2. Shared layer tidak boleh mengenal features atau app
  {
    target: ["./src/lib", "./src/types", "./src/components/ui"],
    from: ["./src/features", "./src/app"],
    message: "Shared layer tidak boleh mengimpor dari src/features atau src/app.",
  },
  // 3. Features tidak boleh mengimpor dari app/
  {
    target: "./src/features",
    from: "./src/app",
    message: "src/features tidak boleh mengimpor dari src/app.",
  },
];

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    settings: { "import/resolver": { typescript: true } },
    rules: {
      // Gunakan "warn" selama migrasi Fase 0–4, ubah ke "error" pada Fase 5
      "import/no-restricted-paths": ["warn", { zones: boundaryZones }],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
```

> **Catatan:** Helper otorisasi inti (`getCurrentSession`, `requireSession`, `requireRole`) ditempatkan di **`src/lib/auth-guard.ts`** (seperti dicontohkan di Bagian 7.1 & 7.4) sehingga seluruh `src/features/*` tetap patuh pada aturan nol *cross-feature import*.

---

## 9. Anti-Patterns: Yang Dilarang vs Yang Benar

| Yang Dilarang | Mengapa Bermasalah | Yang Benar |
|---|---|---|
| Menambah `src/components/modules/FooModule.tsx` baru | Mengulang struktur monolith datar | Buat folder `src/features/foo/` |
| Menaruh `prisma.*` langsung di Client Component atau `page.tsx` | Membocorkan data / melanggar boundary DAL | Buat fungsi di `queries/*.queries.ts` dengan `import "server-only"` + `select` DTO minimal |
| Mengekspor query server di `index.ts` | Memicu error build saat Client Component mengimpor UI dari `index.ts` | Pisahkan ke `server.ts` (`import "server-only"`) |
| Mengimpor `src/features/tasks/components/TaskCard` dari dalam `src/features/events/` | *Tight coupling* & rawan circular dependency | Komposisikan di `src/app/` atau angkat primitif bersama ke `src/components/ui/` |
| Menambah logic bisnis ke `GenbiContext.tsx` | Menghidupkan kembali *god-context* | Simpan state server di PostgreSQL, mutasi via Server Action + `revalidatePath` |
| Menulis `setState` sinkron di dalam `useEffect` atau mutasi variabel saat render | Memicu error React 19 ESLint (`set-state-in-effect`, `immutability`) | Hitung nilai turunan di luar JSX atau gunakan event handler / lazy initializer |
| Menyimpan file upload Base64 di `localStorage` atau hanya menyimpan `file.name` | Quota 5 MB & data tidak ada di server | Gunakan two-step Cloudflare R2 presigned URL (`/api/uploads/*`) |
| Merender `<a href={userUrl}>` tanpa validasi | Vektor XSS `javascript:` | Bungkus dengan `safeHttpUrl(userUrl)` dari `src/lib/url.ts` |

---

## 10. Checklist Pembuatan Fitur Baru & PR Review

### A. Membuat Fitur Baru
- [ ] Pastikan nama fitur terdaftar di Bagian 3 (atau sudah disetujui di PRD).
- [ ] Buat `src/features/<fitur>/` **hanya** dengan sub-folder yang diperlukan.
- [ ] Tulis `schemas/<fitur>.schema.ts` terlebih dahulu sebagai kontrak input.
- [ ] Tulis `queries/<fitur>.queries.ts` (`import "server-only"`) dengan cek auth/role/divisi dan `select` DTO minimal.
- [ ] Tulis `actions/<fitur>.actions.ts` (`"use server"`) dengan validasi Zod, cek otorisasi, `$transaction` bila mengubah poin, dan `revalidatePath`.
- [ ] Bangun komponen UI di `components/` (`<= 400` baris per file).
- [ ] Ekspos API publik melalui `index.ts` (client-safe) dan `server.ts` (server-only).
- [ ] Sambungkan ke route tipis di `src/app/(portal)/<fitur>/page.tsx`.
- [ ] Tambahkan unit test untuk `utils/` dan *negative-path* integration test (`401`/`403`) untuk aksi terproteksi.

### B. Review Sebelum Merge (PR Checklist)
- [ ] Tidak ada file komponen baru > `400` baris fisik.
- [ ] Tidak ada pelanggaran baru `import/no-restricted-paths`.
- [ ] Tidak ada file `index.ts` yang mengekspor modul `server-only`.
- [ ] Tidak ada URL eksternal atau ekspor CSV tanpa sanitasi (`safeHttpUrl` / CSV sanitizer).
- [ ] `npx tsc --noEmit`, `npm run lint`, `npm run build`, dan `npm test` seluruhnya lulus (`exit code 0`).
- [ ] Perubahan terkait migrasi kode existing memperbarui progres tabel Section 6.3 di [PRD.md](file:///D:/Developer/GENergy/docs/PRD.md).

---

## 11. Referensi

- **PRD GENergy `v1.1.0`** — [PRD.md](file:///D:/Developer/GENergy/docs/PRD.md)
- **Next.js Docs — Server and Client Composition & Data Security (`server-only`, `'use server'`)** — https://nextjs.org/docs/15/app/guides/data-security & https://github.com/vercel/next.js/blob/canary/docs/01-app/02-guides/server-and-client-boundary.mdx
- **Bulletproof React — Project Structure & ESLint `import/no-restricted-paths`** — https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md
- **Feature-Sliced Design — Next.js App Router Public API** — https://feature-sliced.design/blog/nextjs-app-router-guide
- **Ramon Gomes Silva — Feature Folders & Lint-Enforced Flat Config Rules** — https://ramongomessilva.com.br/blog/frontend-patterns-for-teams
