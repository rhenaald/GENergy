import type { CommandItem } from "@/components/ui/skiper";
import { canViewContentProject, canViewEvent } from "@/lib/utils";
import type { ContentProject, GenbiEvent, User } from "@/types/genbi";
import type { MainTab, NavItem } from "@/types/shared";

export function buildPortalCommandItems({
  navItems,
  events,
  contentProjects,
  currentUser,
  onNavigate,
}: {
  navItems: NavItem[];
  events: GenbiEvent[];
  contentProjects: ContentProject[];
  currentUser: User;
  onNavigate: (tab: MainTab) => void;
}): CommandItem[] {
  return [
    ...navItems.map((n) => ({
      id: `nav-${n.id}`,
      title: n.label,
      subtitle: n.subtitle,
      group: "Navigasi",
      onSelect: () => onNavigate(n.id),
    })),
    ...events
      .filter((ev) => canViewEvent(ev, currentUser))
      .map((ev) => ({
        id: `cmd-ev-${ev.id}`,
        title: ev.title,
        subtitle: `${ev.category.toUpperCase()} • ${ev.location}`,
        group: "Event",
        onSelect: () => onNavigate("events"),
      })),
    ...contentProjects
      .filter((cp) => canViewContentProject(cp, currentUser))
      .map((cp) => ({
        id: `cmd-cp-${cp.id}`,
        title: `${cp.teamName}: ${cp.theme}`,
        subtitle: `Status: ${cp.status}`,
        group: "Konten",
        onSelect: () => onNavigate("content"),
      })),
  ];
}
