import { Outlet } from "react-router";
import { Sidebar } from "./sidebar";
import { useAuth } from "@/context/auth-context";

export function AppLayout() {
  const { user, profile } = useAuth();

  if (!user || !profile) return null;

  const firstName = profile.first_name || user.email?.split("@")[0] || "";
  const lastName = profile.last_name || "";

  const sidebarUser = {
    id: user.id,
    firstName,
    lastName,
    role: profile.role || "employee",
    jobTitle: profile.job_title || "",
    avatarUrl: profile.avatar_url,
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar user={sidebarUser} />
      <main className="flex-1 overflow-y-auto bg-[#f6f6f8] custom-scrollbar">
        <Outlet />
      </main>
    </div>
  );
}
