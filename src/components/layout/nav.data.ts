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
    requiredPermission: "portal:view",
  },
  {
    id: "events",
    group: "UTAMA",
    label: "Event & Absensi",
    shortLabel: "Event",
    subtitle: "Agenda Bidang, GenBI, BI & form kehadiran",
    requiredPermission: "portal:view",
  },
  {
    id: "tasks",
    group: "KOLABORASI",
    label: "Tugas & Evaluasi",
    shortLabel: "Tugas",
    subtitle: "Daftar tugas aktif dan penilaian poin",
    requiredPermission: "portal:view",
    featureFlag: "TASKS_MODULE",
  },
  {
    id: "content",
    group: "KOLABORASI",
    label: "Team Konten",
    shortLabel: "Konten",
    subtitle: "Pembagian tim, tema, brief, ACC & submit",
    requiredPermission: "portal:view",
    featureFlag: "CONTENT_MODULE",
  },
  {
    id: "rapor",
    group: "EVALUASI",
    label: "Rapor & Prestasi",
    shortLabel: "Rapor",
    subtitle: "Rekam jejak kesibukan, prestasi & cetak PDF",
    requiredPermission: "attendance:view_self",
    featureFlag: "RAPOR_LEGACY_MODULE",
  },
  {
    id: "monitoring",
    group: "EVALUASI",
    label: "Monitoring & Laporan",
    shortLabel: "Pantau",
    subtitle: "Pantau kehadiran & laporan kinerja sesuai scope role aktif",
    featureFlag: "PIC_REPORT_MODULE",
  },
];
