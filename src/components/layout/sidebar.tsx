import { Link } from "react-router";
import { SidebarNavLink } from "./sidebar-nav-link";
import { EMPLOYEE_NAV_ITEMS, MANAGER_NAV_ITEMS, ADMIN_NAV_ITEMS, type NavItem } from "@/lib/utils/constants";
import { SignOutButton } from "./sign-out-button";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { GlobalSearch } from "@/components/search/global-search";

interface SidebarProps {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    role: string;
    jobTitle: string;
    avatarUrl: string | null;
  };
}

export function Sidebar({ user }: SidebarProps) {
  const isManager = user.role === "manager";
  const isAdmin = user.role === "hr_admin";
  const navItems: NavItem[] = isAdmin
    ? ADMIN_NAV_ITEMS
    : isManager
    ? MANAGER_NAV_ITEMS
    : EMPLOYEE_NAV_ITEMS;
  const sectionLabel = isAdmin ? "การบริหารจัดการ" : isManager ? "การจัดการ" : "การเรียนรู้";

  return (
    <aside className="w-64 flex-shrink-0 bg-white border-r border-slate-200 flex flex-col h-full z-40">
      {/* Logo */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center justify-between">
          <Link to="/home" className="flex items-center gap-3">
            <img
              src="/icpl-logo.png"
              alt="ICPL Logo"
              width={40}
              height={40}
              className="rounded-lg"
            />
            <div>
              <span className="text-lg font-bold tracking-tight text-slate-900">
                EduPulse <span className="text-[#004F9F]">LMS</span>
              </span>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                แพลตฟอร์มการเรียนรู้
              </p>
            </div>
          </Link>
          <NotificationBell userId={user.id} />
        </div>
      </div>

      {/* Search */}
      <div className="px-4 py-3">
        <GlobalSearch />
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-3 pb-2">
          {sectionLabel}
        </p>
        {navItems.map((item) => (
          <SidebarNavLink key={item.href} {...item} />
        ))}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-slate-200">
        <div className="flex items-center gap-3 p-2">
          <div className="w-10 h-10 rounded-full bg-[#004F9F]/10 border border-[#004F9F]/20 flex items-center justify-center overflow-hidden shrink-0">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-[#004F9F] font-bold text-xs">
                {user.firstName[0]}{user.lastName[0]}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold truncate">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-xs text-slate-500 truncate">{user.jobTitle || user.role}</p>
          </div>
          <SignOutButton />
        </div>
      </div>
    </aside>
  );
}
