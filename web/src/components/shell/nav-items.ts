import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarCheck,
  Handshake,
  Activity,
  UserCog,
  BarChart3,
  DoorOpen,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };

/** Single source of truth for the primary navigation (sidebar + mobile drawer). */
export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/leads", label: "Leads", icon: Users },
  { href: "/properties", label: "Properties", icon: Building2 },
  { href: "/rooms", label: "Conference Rooms", icon: DoorOpen },
  { href: "/site-visits", label: "Site Visits", icon: CalendarCheck },
  { href: "/deals", label: "Deals", icon: Handshake },
  { href: "/activities", label: "Activities", icon: Activity },
  { href: "/employees", label: "Employees", icon: UserCog },
  { href: "/reports", label: "Reports", icon: BarChart3 },
];
