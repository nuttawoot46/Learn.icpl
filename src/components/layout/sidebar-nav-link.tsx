import { Link, useLocation } from "react-router";
import { useState } from "react";
import {
  LayoutDashboard,
  Home,
  ListChecks,
  Route,
  PlayCircle,
  Clock,
  Users,
  ClipboardList,
  ClipboardCheck,
  UserCheck,
  Calendar,
  PlusCircle,
  BarChart3,
  Library,
  BookOpen,
  List,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  home: Home,
  dashboard: LayoutDashboard,
  checklist: ListChecks,
  route: Route,
  play_circle: PlayCircle,
  timeline: Clock,
  groups: Users,
  assignment: ClipboardList,
  assignment_ind: UserCheck,
  event: Calendar,
  add_circle: PlusCircle,
  analytics: BarChart3,
  library_books: Library,
  auto_stories: BookOpen,
  book_open: BookOpen,
  list: List,
  fact_check: ClipboardCheck,
};

interface SidebarNavLinkProps {
  href: string;
  label: string;
  icon: string;
  children?: { href: string; label: string; icon: string }[];
}

export function SidebarNavLink({ href, label, icon, children }: SidebarNavLinkProps) {
  const { pathname } = useLocation();
  const isActive = pathname === href || (href !== "/home" && href !== "/manager" && href !== "/admin" && pathname.startsWith(href));
  const hasChildren = children && children.length > 0;
  const [isOpen, setIsOpen] = useState(isActive);

  const IconComponent = iconMap[icon] || LayoutDashboard;

  if (hasChildren) {
    return (
      <div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`sidebar-link w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 group ${
            isActive ? "active" : ""
          }`}
        >
          <IconComponent className="w-5 h-5" />
          <span className="text-sm font-medium flex-1 text-left">{label}</span>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>
        <div
          className={`overflow-hidden transition-all duration-200 ${
            isOpen ? "max-h-40 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="ml-4 pl-4 border-l-2 border-slate-100 mt-1 space-y-0.5">
            {children.map((child) => {
              const ChildIcon = iconMap[child.icon] || LayoutDashboard;
              const childActive = pathname === child.href;
              return (
                <Link
                  key={child.href}
                  to={child.href}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                    childActive
                      ? "text-[#004F9F] font-bold bg-[#004F9F]/5"
                      : "text-slate-500 hover:text-slate-700 hover:bg-slate-50 font-medium"
                  }`}
                >
                  <ChildIcon className="w-4 h-4" />
                  {child.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <Link
      to={href}
      className={`sidebar-link flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 group ${
        isActive ? "active" : ""
      }`}
    >
      <IconComponent className="w-5 h-5" />
      <span className="text-sm font-medium">{label}</span>
    </Link>
  );
}
