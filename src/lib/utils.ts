import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ContentProject, GenbiEvent, Task, User } from "@/types/genbi";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function canViewEvent(ev: GenbiEvent, user: User): boolean {
  if (user.role === "super_user") return true;
  if (ev.category !== "bidang" || !ev.divisionId) return true;
  return ev.divisionId === user.divisionId;
}

export function canViewTask(task: Task, user: User): boolean {
  if (user.role === "super_user") return true;
  if (!task.divisionId) return true;
  return task.divisionId === user.divisionId;
}

export function canManageContent(user: User): boolean {
  return (
    user.role === "super_user" ||
    (user.role === "admin" && user.divisionId === "div-medinkom")
  );
}

export function canMonitorMembers(user: User): boolean {
  return (
    user.role === "super_user" ||
    (user.role === "admin" && user.divisionId === "div-msdm")
  );
}

export function canViewContentProject(cp: ContentProject, user: User): boolean {
  if (canManageContent(user)) return true;
  return cp.memberIds.includes(user.id);
}

export function canViewUser(target: User, viewer: User): boolean {
  if (viewer.role === "admin") {
    return target.divisionId === viewer.divisionId;
  }
  return true;
}

export function formatDateID(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatDateTimeID(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function getPredicate(points: number): {
  label: string;
  tone: "emerald" | "blue" | "amber" | "slate";
} {
  if (points >= 85) return { label: "SANGAT MEMUASKAN", tone: "emerald" };
  if (points >= 70) return { label: "MEMUASKAN", tone: "blue" };
  if (points >= 50) return { label: "CUKUP AKTIF", tone: "amber" };
  return { label: "PERLU DITINGKATKAN", tone: "slate" };
}
