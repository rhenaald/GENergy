# GENergy — Analisis & Ekstraksi Color Palette untuk shadcn/ui (Tailwind v4)

| Field | Detail |
|---|---|
| **Rujukan Kode** | `D:\Developer\GENergy\src\` (`globals.css` & seluruh file `.ts/.tsx`) |
| **Target Styling** | **shadcn/ui + Tailwind CSS `v4.3.3`** (`cssVariables: true`, format `oklch()`) |
| **Rujukan Resmi** | [shadcn/ui Theming](https://ui.shadcn.com/docs/theming) · [shadcn/ui Tailwind v4](https://ui.shadcn.com/docs/tailwind-v4) |
| **Catatan** | File ini hanya berisi analisis & konfigurasi siap tempel; belum mengubah `src/app/globals.css`. |

---

## 1. Ringkasan Ekstraksi dari Codebase Aktual

Dari pemindaian seluruh file kode di `src/` ditemukan:
- **14 literal HEX unik** (`417` total kemunculan)
- **6 literal `rgba(...)` unik** (`6` kemunculan)
- **8 famili kelas warna Tailwind** (`963` total kemunculan)

### 1.1 Tabel Literal HEX & Konversi Warna (`HEX` → `OKLCH` → `HSL`)

| HEX | Pakai | Peran Aktual di Codebase | OKLCH (shadcn/ui v4) | HSL |
|---|---:|---|---|---|
| `#00338D` | **238** | **Primary Brand (GenBI Blue)** — tombol, tab aktif, sidebar active, badge, header hero | `oklch(0.359 0.157 261.2)` | `hsl(218 100.0% 27.6%)` |
| `#FAFAF8` | **98** | **Warm Off-White Canvas** — background halaman, input, kartu sekunder | `oklch(0.985 0.003 106.4)` | `hsl(60 16.7% 97.6%)` |
| `#E31E24` | **49** | **Brand Accent / BI Red** — hover CTA, highlight aktif, badge BI | `oklch(0.585 0.225 27.0)` | `hsl(358 77.9% 50.4%)` |
| `#00266B` | **8** | **Primary Hover / Deep Blue** — state hover tombol `content`/`rapor` | `oklch(0.297 0.127 260.9)` | `hsl(219 100.0% 21.0%)` |
| `#F8FAFC` | **5** | **Cool Background (`slate-50`)** — `--background` di `globals.css`, sidebar user card | `oklch(0.984 0.003 247.9)` | `hsl(210 40.0% 98.0%)` |
| `#0F172A` | **5** | **Primary Ink / Foreground (`slate-900`)** — `--foreground` di `globals.css` | `oklch(0.208 0.040 265.8)` | `hsl(222 47.4% 11.2%)` |
| `#FCA5A5` | **3** | **Soft Red Highlight (`red-300`)** — teks aksen di atas `#00338D` (landing/footer) | `oklch(0.808 0.103 19.6)` | `hsl(0 93.5% 81.8%)` |
| `#001F5C` | **2** | **Deep Navy** — lanyard 3D ID Card & dasar hero landing | `oklch(0.266 0.115 261.1)` | `hsl(220 100.0% 18.0%)` |
| `#001845` | **2** | **Deepest Navy** — start gradient `PointsHeroCard` & strip belakang ID Card | `oklch(0.225 0.091 259.8)` | `hsl(219 100.0% 13.5%)` |
| `#1D4ED8` | **1** | **Bright Blue (`blue-700`)** — end gradient `PointsHeroCard` | `oklch(0.488 0.217 264.4)` | `hsl(224 76.3% 48.0%)` |
| `#FFFFFF` | **1** | **Pure White** — background print (sebagian besar pakai `bg-white` Tailwind) | `oklch(1.000 0.000 0)` | `hsl(0 0.0% 100.0%)` |
| `#0A3D91` | **1** | **Card Photo Backdrop** — frame foto `IdCardFrontFace` | `oklch(0.386 0.148 260.5)` | `hsl(217 87.1% 30.4%)` |
| `#10B981` | **1** | **Success / Active (`emerald-500`)** — segmen chart `monitoring.utils.ts` | `oklch(0.696 0.149 162.5)` | `hsl(160 84.1% 39.4%)` |
| `#F1F5F9` | **1** | **Muted / Track (`slate-100`)** — track donut chart `StatusDonutChart` | `oklch(0.968 0.007 247.9)` | `hsl(210 40.0% 96.1%)` |

### 1.2 Literal `rgba(...)` yang Ditemukan

| Nilai | Lokasi | Kegunaan |
|---|---|---|
| `rgba(29, 78, 216, 0.1)` | `src/app/globals.css` | Ambient radial glow biru (`.light-studio-bg`) |
| `rgba(200, 16, 46, 0.05)` | `src/app/globals.css` | Ambient radial glow merah (`#C8102E`) |
| `rgba(0, 51, 141, 0.22)` | `src/features/auth/components/IdCardFrontFace.tsx` | Bayangan kartu 3D depan |
| `rgba(0, 51, 141, 0.35)` | `src/features/auth/components/IdCardBackFace.tsx` | Bayangan kartu 3D belakang |
| `rgba(255, 255, 255, 0.42)` / `0` | `src/features/auth/hooks/use-id-card-physics.ts` | Efek pantulan cahaya (*glare*) kartu 3D |

### 1.3 Distribusi Kelas Warna Tailwind (`963` Kemunculan)

| Famili | Total | Kelas Terbanyak | Pemetaan Semantik |
|---|---:|---|---|
| `slate` | **623** (64.7%) | `border-slate-200` (127), `text-slate-700` (89), `text-slate-900` (85), `text-slate-500` (81), `text-slate-600` (53), `text-slate-400` (42) | Neutral base, border, foreground, muted |
| `white` | **227** (23.6%) | `bg-white` (121), `text-white` (76), `bg-white/95` (6) | `--card`, `--popover`, `--primary-foreground` |
| `blue` | **65** (6.7%) | `bg-blue-50` (15), `bg-blue-100` (11), `border-blue-200` (8), `text-blue-200` (7) | `--accent` / soft tint dari Primary |
| `emerald` | **41** (4.3%) | `text-emerald-800` (7), `text-emerald-700` (6), `bg-emerald-600` (6), `bg-emerald-100` (5) | Custom token `--success` (ACC/Selesai/Hadir) |
| `amber` | **25** (2.6%) | `bg-amber-100` (7), `text-amber-800` (5), `text-amber-700` (5) | Custom token `--warning` (Menunggu Review/Cukup) |
| `rose` | **22** (2.3%) | `bg-rose-50` (7), `border-rose-200` (5), `text-rose-700` (4) | `--destructive` soft tint (Revisi/Error/Perlu Perhatian) |
| `indigo` | **4** (0.4%) | `bg-indigo-500` (2), `text-indigo-700` (1), `bg-indigo-50` (1) | Event kategori **Bidang** (`--chart-4` / `--category-bidang`) |
| `black` | **1** (0.1%) | `bg-black/15` (1) | Overlay kartu ID belakang |

---

## 2. Inkonsistensi Warna yang Harus Dirapikan Saat Migrasi shadcn/ui

1. **Dual Canvas Background:** `src/app/globals.css` menetapkan `--background: #f8fafc` (`slate-50` dingin, `5` pakai), sementara seluruh halaman/komponen utama memakai `#FAFAF8` (*warm off-white*, **`98` pakai**).
   - **Rekomendasi:** Jadikan **`#FAFAF8`** sebagai `--background` agar konsisten dengan tampilan aktual aplikasi, dan `#F8FAFC` / `#F1F5F9` sebagai `--secondary` / `--muted`.
2. **Dual Merah (`#E31E24` vs `#C8102E`):** Seluruh UI memakai `#E31E24` (`49` pakai), tetapi `globals.css` memakai `rgba(200, 16, 46, 0.05)` (`#C8102E`). Selain itu, `#C8102E` memiliki kontras lebih aman (`5.88:1` vs `4.69:1` terhadap putih).
   - **Rekomendasi:** Pertahankan `#E31E24` untuk `--destructive` / `--brand-red` (identitas brand), dan pakai `#C8102E` untuk hover `--brand-red-hover`.
3. **Hardcoded Blue Non-Brand (Harus diganti ke `primary` / `#00338D`):**
   - `src/features/rapor/view/RaporView.tsx:65` — `bg-blue-700 hover:bg-blue-800`
   - `src/features/rapor/components/RaporSummaryCard.tsx:35,48,51,121` — `text-blue-700`, `text-blue-800`, `bg-blue-100`
   - `src/features/monitoring/components/DivisionPerformanceGrid.tsx:61` — `bg-blue-500`
   - `src/features/monitoring/components/MemberListPanel.tsx:140` — `text-blue-600`

---

## 3. Audit Rasio Kontras WCAG 2.2 (Hasil Perhitungan Eksak)

| Pasangan (FG on BG) | HEX | Rasio | Status WCAG | Catatan Tindakan |
|---|---|---:|---|---|
| Foreground / Warm Canvas | `#0F172A` on `#FAFAF8` | **17.08:1** | `AAA` | Sangat baik |
| Card FG / Card | `#0F172A` on `#FFFFFF` | **17.85:1** | `AAA` | Sangat baik |
| Body FG (`slate-600`) / White | `#475569` on `#FFFFFF` | **7.58:1** | `AAA` | Sangat baik |
| Primary FG / Primary | `#FFFFFF` on `#00338D` | **11.30:1** | `AAA` | Sangat baik |
| Primary FG / Primary Hover | `#FFFFFF` on `#00266B` | **14.10:1** | `AAA` | Sangat baik |
| Primary / Accent (`blue-50`) | `#00338D` on `#EFF6FF` | **10.38:1** | `AAA` | Sangat baik |
| Soft Red / Primary | `#FCA5A5` on `#00338D` | **5.95:1** | `AA` | Aman untuk aksen di hero/footer |
| White / Brand Red | `#FFFFFF` on `#E31E24` | **4.69:1** | `AA` | Lolos tipis — jaga ukuran teks `>= 12px bold` |
| White / Crimson Hover | `#FFFFFF` on `#C8102E` | **5.88:1** | `AA` | Aman untuk hover tombol destruktif |
| Muted FG (`slate-500`) / White | `#64748B` on `#FFFFFF` | **4.76:1** | `AA` | **Gunakan ini untuk `--muted-foreground`** |
| Muted FG (`slate-500`) / Warm Canvas | `#64748B` on `#FAFAF8` | **4.55:1** | `AA` | Aman |
| Emerald-800 / Emerald-50 | `#065F46` on `#ECFDF5` | **7.29:1** | `AAA` | Direkomendasikan untuk badge *Success* |
| Amber-800 / Amber-50 | `#92400E` on `#FFFBEB` | **6.84:1** | `AA` | Direkomendasikan untuk badge *Warning* |
| Indigo-700 / Indigo-50 | `#4338CA` on `#EEF2FF` | **7.07:1** | `AAA` | Aman untuk badge event *Bidang* |
| Brand Red / `rose-50` | `#E31E24` on `#FEF2F2` | **4.29:1** | `AA-Large` | ⚠️ Sedikit di bawah `4.5:1` untuk badge kecil — pakai `#C8102E` atau `#BE123C` |
| **Subtle (`slate-400`) / White** | `#94A3B8` on `#FFFFFF` | **2.56:1** | **`FAIL`** | ❌ Dipakai `42×`! Ganti ke `--muted-foreground` (`#64748B`) untuk teks bermakna |
| **White / `emerald-500`** | `#FFFFFF` on `#10B981` | **2.54:1** | **`FAIL`** | ❌ Hanya untuk dot/bar chart, **jangan** untuk tombol/badge teks putih |
| **White / `emerald-600`** | `#FFFFFF` on `#059669` | **3.77:1** | `AA-Large` | ⚠️ Kurang untuk teks `< 14px` — pakai `#065F46` (`emerald-800`) untuk filled badge kecil |
| Dark FG / Dark BG *(opsi `.dark`)* | `#F8FAFC` on `#0B1120` | **18.00:1** | `AAA` | Aman |
| Dark Primary FG / `blue-400` *(opsi `.dark`)* | `#0F172A` on `#60A5FA` | **7.02:1** | `AAA` | Pakai teks gelap di tombol biru terang dark mode |
| Dark FG / `red-400` *(opsi `.dark`)* | `#0F172A` on `#F87171` | **6.45:1** | `AA` | Hindari teks putih di atas `#F87171` (`2.77:1` FAIL) |
| Dark Muted FG / Dark Card *(opsi `.dark`)* | `#94A3B8` on `#111827` | **6.92:1** | `AA` | Aman |

---

## 4. Pemetaan Token shadcn/ui (Siap Pakai di `components.json` & `src/app/globals.css`)

### 4.1 `components.json` (Tailwind v4)
```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "base-nova",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/app/globals.css",
    "baseColor": "slate",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "ui": "@/components/ui",
    "utils": "@/lib/utils",
    "lib": "@/lib",
    "hooks": "@/hooks"
  }
}
```
*(Catatan: sesuaikan `"style"` jika memakai `"new-york"` atau `"base-nova"` sesuai pilihan `npx shadcn@latest init`.)*

### 4.2 `src/app/globals.css` — Konfigurasi Lengkap Tailwind v4 + shadcn/ui

```css
@import "tailwindcss";
@import "shadcn/tailwind.css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  /* Fonts */
  --font-sans: var(--font-plus-jakarta), system-ui, -apple-system, sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, monospace;

  /* Core shadcn/ui Semantic Tokens */
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary-hover: var(--primary-hover);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);

  /* Custom Brand & Status Tokens (GENergy / GenBI Unsil) */
  --color-brand-navy: var(--brand-navy);
  --color-brand-red: var(--brand-red);
  --color-brand-red-hover: var(--brand-red-hover);
  --color-brand-red-soft: var(--brand-red-soft);
  --color-success: var(--success);
  --color-success-foreground: var(--success-foreground);
  --color-success-subtle: var(--success-subtle);
  --color-warning: var(--warning);
  --color-warning-foreground: var(--warning-foreground);
  --color-warning-subtle: var(--warning-subtle);
  --color-category-bidang: var(--category-bidang);
  --color-category-bidang-subtle: var(--category-bidang-subtle);

  /* Charts (Event Categories & Monitoring Donut/Bar) */
  --color-chart-1: var(--chart-1); /* GenBI Blue (#00338D) */
  --color-chart-2: var(--chart-2); /* Success / Active (#10B981) */
  --color-chart-3: var(--chart-3); /* BI Red (#E31E24) */
  --color-chart-4: var(--chart-4); /* Bidang Indigo (#6366F1) */
  --color-chart-5: var(--chart-5); /* Warning / Mid (#F59E0B) */

  /* Sidebar */
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-ring: var(--sidebar-ring);

  /* Radius Scale (base 0.75rem -> rounded-3xl ~ 1.65rem mendekati desain existing) */
  --radius-sm: calc(var(--radius) * 0.6);
  --radius-md: calc(var(--radius) * 0.8);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.33);
  --radius-2xl: calc(var(--radius) * 1.66);
  --radius-3xl: calc(var(--radius) * 2.0);
  --radius-4xl: calc(var(--radius) * 2.66);
}

:root {
  --radius: 0.75rem;

  /* Base & Surfaces (#FAFAF8 canvas, #FFFFFF card, #0F172A text) */
  --background: oklch(0.985 0.003 106.4);           /* #FAFAF8 */
  --foreground: oklch(0.208 0.040 265.8);           /* #0F172A */
  --card: oklch(1.000 0.000 0);                     /* #FFFFFF */
  --card-foreground: oklch(0.208 0.040 265.8);      /* #0F172A */
  --popover: oklch(1.000 0.000 0);                  /* #FFFFFF */
  --popover-foreground: oklch(0.208 0.040 265.8);   /* #0F172A */

  /* Brand Primary (GenBI Blue #00338D -> hover #00266B) */
  --primary: oklch(0.359 0.157 261.2);              /* #00338D */
  --primary-foreground: oklch(1.000 0.000 0);       /* #FFFFFF */
  --primary-hover: oklch(0.297 0.127 260.9);        /* #00266B */

  /* Neutral Supports (Slate family) */
  --secondary: oklch(0.984 0.003 247.9);            /* #F8FAFC */
  --secondary-foreground: oklch(0.208 0.040 265.8); /* #0F172A */
  --muted: oklch(0.968 0.007 247.9);                /* #F1F5F9 */
  --muted-foreground: oklch(0.554 0.041 257.4);     /* #64748B (4.55:1 AA on #FAFAF8) */

  /* Interactive Accent (soft GenBI Blue tint) */
  --accent: oklch(0.970 0.014 254.6);               /* #EFF6FF (blue-50) */
  --accent-foreground: oklch(0.359 0.157 261.2);    /* #00338D (10.38:1 AAA) */

  /* Destructive / BI Red (#E31E24) */
  --destructive: oklch(0.585 0.225 27.0);           /* #E31E24 (4.69:1 AA w/ white) */
  --destructive-foreground: oklch(1.000 0.000 0);   /* #FFFFFF */

  /* Borders & Focus Ring */
  --border: oklch(0.929 0.013 255.5);               /* #E2E8F0 (slate-200) */
  --input: oklch(0.929 0.013 255.5);                /* #E2E8F0 */
  --ring: oklch(0.359 0.157 261.2);                 /* #00338D */

  /* Brand Extensions */
  --brand-navy: oklch(0.225 0.091 259.8);           /* #001845 */
  --brand-red: oklch(0.585 0.225 27.0);             /* #E31E24 */
  --brand-red-hover: oklch(0.530 0.207 22.3);       /* #C8102E (5.88:1 AA w/ white) */
  --brand-red-soft: oklch(0.808 0.103 19.6);        /* #FCA5A5 */

  /* Semantic Status (WCAG AA/AAA) */
  --success: oklch(0.432 0.086 166.9);              /* #065F46 (aman utk filled badge kecil) */
  --success-foreground: oklch(1.000 0.000 0);       /* #FFFFFF */
  --success-subtle: oklch(0.979 0.021 166.1);       /* #ECFDF5 (emerald-50) */
  --warning: oklch(0.473 0.125 46.2);               /* #92400E (amber-800) */
  --warning-foreground: oklch(1.000 0.000 0);       /* #FFFFFF */
  --warning-subtle: oklch(0.987 0.021 95.3);        /* #FFFBEB (amber-50) */
  --category-bidang: oklch(0.457 0.215 277.0);      /* #4338CA (indigo-700) */
  --category-bidang-subtle: oklch(0.962 0.018 272.3); /* #EEF2FF (indigo-50) */

  /* Charts */
  --chart-1: oklch(0.359 0.157 261.2);              /* #00338D (GenBI) */
  --chart-2: oklch(0.696 0.149 162.5);              /* #10B981 (Aktif) */
  --chart-3: oklch(0.585 0.225 27.0);               /* #E31E24 (BI / Perlu Perhatian) */
  --chart-4: oklch(0.585 0.204 277.1);              /* #6366F1 (Bidang) */
  --chart-5: oklch(0.769 0.165 70.1);               /* #F59E0B (Warning / Prestasi) */

  /* Sidebar */
  --sidebar: oklch(1.000 0.000 0 / 80%);            /* bg-white/80 */
  --sidebar-foreground: oklch(0.208 0.040 265.8);   /* #0F172A */
  --sidebar-primary: oklch(0.359 0.157 261.2);      /* #00338D */
  --sidebar-primary-foreground: oklch(1.000 0.000 0);
  --sidebar-accent: oklch(0.970 0.014 254.6);       /* #EFF6FF */
  --sidebar-accent-foreground: oklch(0.359 0.157 261.2);
  --sidebar-border: oklch(0.929 0.013 255.5 / 70%);
  --sidebar-ring: oklch(0.359 0.157 261.2);
}

/* Opsional — Siap pakai jika dark mode diaktifkan di masa depan */
.dark {
  --background: oklch(0.180 0.032 266.6);           /* #0B1120 */
  --foreground: oklch(0.984 0.003 247.9);           /* #F8FAFC (18.00:1 AAA) */
  --card: oklch(0.210 0.032 264.7);                 /* #111827 */
  --card-foreground: oklch(0.984 0.003 247.9);
  --popover: oklch(0.210 0.032 264.7);
  --popover-foreground: oklch(0.984 0.003 247.9);

  --primary: oklch(0.714 0.143 254.6);              /* #60A5FA (7.02:1 AAA w/ #0F172A) */
  --primary-foreground: oklch(0.208 0.040 265.8);   /* #0F172A */
  --primary-hover: oklch(0.623 0.188 259.8);        /* #3B82F6 */

  --secondary: oklch(0.279 0.037 260.0);            /* #1E293B */
  --secondary-foreground: oklch(0.984 0.003 247.9);
  --muted: oklch(0.279 0.037 260.0);                /* #1E293B */
  --muted-foreground: oklch(0.711 0.035 256.8);     /* #94A3B8 (6.92:1 AA) */
  --accent: oklch(0.279 0.037 260.0);
  --accent-foreground: oklch(0.984 0.003 247.9);

  --destructive: oklch(0.711 0.166 22.2);           /* #F87171 (6.45:1 AA w/ #0F172A) */
  --destructive-foreground: oklch(0.208 0.040 265.8);

  --border: oklch(1 0 0 / 12%);
  --input: oklch(1 0 0 / 16%);
  --ring: oklch(0.714 0.143 254.6);

  --brand-navy: oklch(0.225 0.091 259.8);
  --brand-red: oklch(0.711 0.166 22.2);
  --brand-red-hover: oklch(0.585 0.225 27.0);
  --brand-red-soft: oklch(0.808 0.103 19.6);

  --success: oklch(0.696 0.149 162.5);
  --success-foreground: oklch(0.208 0.040 265.8);
  --success-subtle: oklch(0.25 0.05 162);
  --warning: oklch(0.769 0.165 70.1);
  --warning-foreground: oklch(0.208 0.040 265.8);
  --warning-subtle: oklch(0.28 0.06 70);
  --category-bidang: oklch(0.68 0.16 277);
  --category-bidang-subtle: oklch(0.25 0.05 277);

  --chart-1: oklch(0.714 0.143 254.6);
  --chart-2: oklch(0.696 0.149 162.5);
  --chart-3: oklch(0.711 0.166 22.2);
  --chart-4: oklch(0.68 0.16 277);
  --chart-5: oklch(0.769 0.165 70.1);

  --sidebar: oklch(0.210 0.032 264.7);
  --sidebar-foreground: oklch(0.984 0.003 247.9);
  --sidebar-primary: oklch(0.714 0.143 254.6);
  --sidebar-primary-foreground: oklch(0.208 0.040 265.8);
  --sidebar-accent: oklch(0.279 0.037 260.0);
  --sidebar-accent-foreground: oklch(0.984 0.003 247.9);
  --sidebar-border: oklch(1 0 0 / 12%);
  --sidebar-ring: oklch(0.714 0.143 254.6);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
}

.light-studio-bg {
  background-color: var(--background);
  background-image:
    radial-gradient(ellipse 80% 45% at 50% -10%, color-mix(in oklch, var(--primary) 10%, transparent), transparent),
    radial-gradient(ellipse 50% 35% at 85% 5%, color-mix(in oklch, var(--brand-red) 5%, transparent), transparent);
}
```

---

## 5. Panduan Singkat Penggantian Kelas Saat Migrasi

| Kelas Lama di Codebase | Ganti ke Token shadcn/ui |
|---|---|
| `bg-[#00338D]`, `bg-blue-700`, `text-[#00338D]`, `text-blue-700` | `bg-primary`, `text-primary` |
| `hover:bg-[#00266B]`, `hover:bg-blue-800` | `hover:bg-primary-hover` |
| `bg-[#FAFAF8]`, `bg-[#F8FAFC]` | `bg-background` / `bg-secondary` |
| `bg-white` (kartu/modal) | `bg-card text-card-foreground` |
| `border-slate-200`, `border-slate-200/80` | `border-border` |
| `text-slate-900` | `text-foreground` |
| `text-slate-500`, `text-slate-400` *(teks bermakna)* | `text-muted-foreground` |
| `bg-blue-50 text-[#00338D]` | `bg-accent text-accent-foreground` |
| `bg-[#E31E24] text-white` | `bg-destructive text-destructive-foreground` atau `bg-brand-red text-white` |
| `bg-emerald-50 text-emerald-800` | `bg-success-subtle text-success` |
| `bg-amber-50 text-amber-800` | `bg-warning-subtle text-warning` |
| `bg-indigo-50 text-indigo-700` | `bg-category-bidang-subtle text-category-bidang` |

---

## 6. Referensi

- **shadcn/ui Official Docs — Theming (Tailwind v4 & OKLCH):** https://ui.shadcn.com/docs/theming
- **shadcn/ui Official Docs — Tailwind v4 Setup:** https://ui.shadcn.com/docs/tailwind-v4
- **shadcn/ui Source — `theming.mdx`:** https://github.com/shadcn-ui/ui/blob/main/apps/v4/content/docs/(root)/theming.mdx
