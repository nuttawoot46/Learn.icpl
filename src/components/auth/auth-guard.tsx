import { Navigate } from "react-router";
import { useAuth } from "@/context/auth-context";
import type { ReactNode } from "react";

interface AuthGuardProps {
  children: ReactNode;
  requiredRole?: "manager" | "hr_admin";
}

export function AuthGuard({ children, requiredRole }: AuthGuardProps) {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="loader mx-auto mb-4" />
          <p className="text-sm text-slate-500">กำลังโหลด...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && profile?.role !== requiredRole) {
    return <Navigate to="/home" replace />;
  }

  return <>{children}</>;
}
