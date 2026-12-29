import type {
  DivisionShowcase,
  HeroMetric,
  NavSection,
  PortalPillar,
  ProgramStudy,
} from "../types/landing.types";

export const PROGRAM_STUDIES: ProgramStudy[] = [
  {
    code: "01",
    tag: "PROGRAM / 01 — BANK INDONESIA",
    title: "BI Goes to Campus & Cinta Bangga Paham Rupiah",
    summary:
      "Kolaborasi langsung bersama KPw Bank Indonesia Tasikmalaya untuk memperluas literasi QRIS, ekonomi digital, dan kebanksentralan di Universitas Siliwangi.",
    metric: "15 Poin / Kehadiran",
    image: "/images/prog-seminar.jpg",
  },
  {
    code: "02",
    tag: "PROGRAM / 02 — KOMISARIAT",
    title: "GenBI Unsil Mengabdi & Upgrading Pengurus",
    summary:
      "Aksi pengabdian masyarakat berbasis pemberdayaan UMKM dan edukasi keuangan pelajar di wilayah Priangan Timur.",
    metric: "12 Poin / Kehadiran",
    image: "/images/prog-mengabdi.jpg",
  },
  {
    code: "03",
    tag: "PROGRAM / 03 — KREATIF",
    title: "Creative Content Lab & Publikasi Digital",
    summary:
      "Produksi konten edukatif terstruktur mulai dari pembagian tim, penetapan tema, review brief oleh Admin, hingga publikasi final.",
    metric: "20+ Poin / Proyek",
    image: "/images/prog-creative.jpg",
  },
];

export const DIVISIONS_SHOWCASE: DivisionShowcase[] = [
  {
    num: "01",
    name: "Bid. Soslingmas",
    short: "Sosial, lingkungan hidup & pengabdian masyarakat.",
    detail:
      "Menggerakkan aksi sosial kemasyarakatan, program desa binaan, dan kampanye kampus hijau berkelanjutan di Universitas Siliwangi.",
  },
  {
    num: "02",
    name: "Bid. Pendidikan & Riset",
    short: "Literasi keuangan, riset & GenBI Mengajar.",
    detail:
      "Menyusun modul edukasi kebanksentralan, kajian akademik, serta pendampingan pelajar dan mahasiswa di Priangan Timur.",
  },
  {
    num: "03",
    name: "Bid. Ekraf & Kemitraan",
    short: "Ekonomi kreatif, UMKM binaan & kemitraan.",
    detail:
      "Mendorong kewirausahaan mahasiswa, digitalisasi QRIS untuk UMKM lokal, dan perluasan jejaring kolaborasi eksternal.",
  },
  {
    num: "04",
    name: "Bid. Branding & Marketing",
    short: "Strategi citra organisasi & kampanye publik.",
    detail:
      "Merancang strategi branding GenBI Unsil, publikasi program unggulan, serta penguatan komunikasi organisasi.",
  },
  {
    num: "05",
    name: "Bid. MSDM",
    short: "Pengembangan kapasitas & keaktifan anggota.",
    detail:
      "Mengelola kaderisasi, upgrading internal, monitoring poin keaktifan, dan evaluasi kinerja anggota sepanjang periode.",
  },
  {
    num: "06",
    name: "Biro Medinkom",
    short: "Media, informasi, desain & produksi konten.",
    detail:
      "Mengelola produksi visual, brief konten tim, dokumentasi event, dan publikasi digital resmi GenBI Unsil.",
  },
];

export const PORTAL_PILLARS: PortalPillar[] = [
  {
    id: "absensi",
    title: "Kehadiran Event yang Praktis",
    desc: "Catat kehadiran di setiap kegiatan Bidang, GenBI, maupun Bank Indonesia cukup lewat form singkat dan unggah bukti kegiatan.",
  },
  {
    id: "konten",
    title: "Kolaborasi Tim Konten Terarah",
    desc: "Mulai dari pembagian tim dan tema, pengajuan brief, persetujuan Kepala Bidang, hingga pengumpulan karya akhir dalam satu alur rapi.",
  },
  {
    id: "evaluasi",
    title: "Poin Keaktifan & Rapor Anggota",
    desc: "Setiap kontribusi tercatat otomatis menjadi poin keaktifan, peringkat leaderboard, dan rekap rapor evaluasi yang siap dicetak.",
  },
];

export const NAV_SECTIONS: NavSection[] = [
  { id: "program", label: "Program" },
  { id: "bidang", label: "Bidang" },
  { id: "ekosistem", label: "Ekosistem" },
  { id: "tentang", label: "Tentang" },
];

export function buildHeroMetrics(memberCount: number): HeroMetric[] {
  return [
    {
      val: `${memberCount}+`,
      label: "Anggota Aktif Terdaftar",
      cls: "text-[#00338D]",
    },
    {
      val: "3 Kategori",
      label: "Event Bidang, GenBI & BI",
      cls: "text-[#00338D]",
    },
    {
      val: "4 Tahap",
      label: "Workflow Team Konten",
      cls: "text-[#E31E24]",
    },
    {
      val: "PDF",
      label: "Rapor Evaluasi Anggota",
      cls: "text-[#00338D]",
    },
  ];
}
