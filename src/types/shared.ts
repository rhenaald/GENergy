export type MainTab =
  | "dashboard"
  | "events"
  | "tasks"
  | "content"
  | "rapor"
  | "monitoring";

export type NavGroup = "UTAMA" | "KOLABORASI" | "EVALUASI";

export interface NavItem {
  id: MainTab;
  group: NavGroup;
  label: string;
  shortLabel: string;
  subtitle: string;
}
