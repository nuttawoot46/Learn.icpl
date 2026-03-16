import { useAuth } from "@/context/auth-context";
import { useNavigate } from "react-router";
import { LogOut } from "lucide-react";

export function SignOutButton() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <button
      onClick={handleSignOut}
      className="ml-auto p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
      title="Sign Out"
    >
      <LogOut className="w-5 h-5" />
    </button>
  );
}
