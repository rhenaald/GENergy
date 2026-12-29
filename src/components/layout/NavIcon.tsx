import {
  Award,
  CalendarDays,
  ClipboardList,
  Film,
  LayoutDashboard,
  Users,
} from "lucide-react";
import type { MainTab } from "@/types/shared";

interface NavIconProps {
  id: MainTab;
  className?: string;
}

export function NavIcon({ id, className = "h-4 w-4" }: NavIconProps) {
  switch (id) {
    case "dashboard":
      return <LayoutDashboard className={className} />;
    case "events":
      return <CalendarDays className={className} />;
    case "tasks":
      return <ClipboardList className={className} />;
    case "content":
      return <Film className={className} />;
    case "rapor":
      return <Award className={className} />;
    case "monitoring":
      return <Users className={className} />;
  }
}
