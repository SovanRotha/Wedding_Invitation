import {
  BookHeart, CalendarClock, Church, Contact, Heart, Images, Languages, LayoutDashboard, LibraryBig, MailCheck, Music, Palette, Settings, ShieldCheck, UsersRound, type LucideIcon,
} from "lucide-react";
import type { Ability } from "./types";

export interface Module {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Everyone sees modules without one. */
  needs?: Ability;
}

export const modules: Module[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/wedding", label: "Wedding Information", icon: Church, needs: "content" },
  { href: "/admin/couple", label: "Couple Profile", icon: UsersRound, needs: "content" },
  { href: "/admin/story", label: "Love Story", icon: Heart, needs: "content" },
  { href: "/admin/schedule", label: "Wedding Schedule", icon: CalendarClock, needs: "content" },
  { href: "/admin/gallery", label: "Photo Gallery", icon: Images, needs: "content" },
  { href: "/admin/media", label: "Media Library", icon: LibraryBig, needs: "content" },
  { href: "/admin/rsvps", label: "RSVP Management", icon: MailCheck, needs: "guests" },
  { href: "/admin/guests", label: "Guest Management", icon: Contact, needs: "guests" },
  { href: "/admin/guestbook", label: "Guestbook", icon: BookHeart, needs: "guests" },
  { href: "/admin/music", label: "Music Management", icon: Music, needs: "content" },
  { href: "/admin/appearance", label: "Website Appearance", icon: Palette, needs: "content" },
  { href: "/admin/languages", label: "Language Management", icon: Languages, needs: "content" },
  { href: "/admin/settings", label: "Website Settings", icon: Settings },
  { href: "/admin/control", label: "Super Admin", icon: ShieldCheck, needs: "system" },
];
