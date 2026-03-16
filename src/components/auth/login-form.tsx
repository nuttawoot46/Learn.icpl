import { supabase } from "@/lib/supabase";
import { Info } from "lucide-react";

export function LoginForm() {
  const handleSignIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "azure",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        scopes: "email profile openid Calendars.ReadWrite offline_access",
      },
    });
  };

  return (
    <div className="space-y-6">
      <button
        onClick={handleSignIn}
        className="w-full flex items-center justify-center gap-3 bg-[#004F9F] hover:bg-[#004F9F]/90 text-white font-bold py-4 px-6 rounded-lg transition-all shadow-lg shadow-[#004F9F]/20 active:scale-[0.98] cursor-pointer"
      >
        <div className="bg-white p-1 rounded-sm">
          <svg className="size-5" viewBox="0 0 21 21" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 0h10v10H0z" fill="#f25022" />
            <path d="M11 0h10v10H11z" fill="#7fbb00" />
            <path d="M0 11h10v10H0z" fill="#00a4ef" />
            <path d="M11 11h10v10H11z" fill="#ffb900" />
          </svg>
        </div>
        <span className="text-lg">เข้าสู่ระบบด้วย Microsoft</span>
      </button>

      <div className="relative flex py-5 items-center">
        <div className="flex-grow border-t border-slate-200" />
        <span className="flex-shrink mx-4 text-slate-400 text-sm font-medium">
          พนักงานภายในองค์กร
        </span>
        <div className="flex-grow border-t border-slate-200" />
      </div>

      <div className="bg-[#004F9F]/5 border border-[#004F9F]/20 p-4 rounded-lg flex gap-4 items-start">
        <Info className="w-5 h-5 text-[#004F9F] shrink-0" />
        <p className="text-sm text-slate-600 leading-relaxed">
          การเข้าถึงจัดการผ่าน Microsoft Entra ID กรุณาใช้อีเมลบริษัทของคุณในการยืนยันตัวตน
        </p>
      </div>
    </div>
  );
}
