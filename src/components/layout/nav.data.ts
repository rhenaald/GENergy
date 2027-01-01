import type { NavGroup, NavItem } from "@/types/shared";

export const PORTAL_NAV_GROUPS: NavGroup[] = [
  "UTAMA",
  "KOLABORASI",
  "EVALUASI",
];

export const PORTAL_NAV_ITEMS: NavItem[] = [
  {
    id: "dashboard",
    group: "UTAMA",
    label: "Dashboard",
    shortLabel: "Dashboard",
    subtitle: "Ringkasan poin keaktifan, peringkat & agenda",
  },
  {
    id: "events",
    group: "UTAMA",
    label: "Event & Absensi",
    shortLabel: "Event",
    subtitle: "Agenda Bidang, GenBI, BI & form kehadiran",
  },
  {
    id: "tasks",
    group: "KOLABORASI",
    label: "Tugas & Evaluasi",
    shortLabel: "Tugas",
    subtitle: "Daftar tugas aktif dan penilaian poin",
  },
  {
    id: "content",
    group: "KOLABORASI",
    label: "Team Konten",
    shortLabel: "Konten",
    subtitle: "Pembagian tim, tema, brief, ACC & submit",
  },
  {
    id: "rapor",
    group: "EVALUASI",
    label: "Rapor & Prestasi",
    shortLabel: "Rapor",
    subtitle: "Rekam jejak kesibukan, prestasi & cetak PDF",
  },
  {
    id: "monitoring",
    group: "EVALUASI",
    label: "Monitoring Anggota",
    shortLabel: "Pantau",
    subtitle: "Pantau keaktifan, kehadiran & prestasi anggota GenBI",
  },
];
