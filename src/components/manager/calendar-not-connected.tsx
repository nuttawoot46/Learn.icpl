import { supabase } from "@/lib/supabase";
import { AlertTriangle } from "lucide-react";

export function CalendarNotConnected() {
  const handleReconnect = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "azure",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/manager/meetings`,
        scopes: "email profile openid Calendars.ReadWrite offline_access",
      },
    });
  };

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-center">
      <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-3" />
      <h3 className="text-lg font-bold text-slate-900 mb-2">
        ยังไม่ได้เชื่อมต่อปฏิทิน Outlook
      </h3>
      <p className="text-sm text-slate-600 mb-4">
        กรุณาอนุญาตการเข้าถึงปฏิทินเพื่อดูตารางว่างและส่งคำเชิญประชุม
      </p>
      <button
        onClick={handleReconnect}
        className="px-6 py-2.5 bg-[#004F9F] hover:bg-[#004F9F]/90 text-white font-bold rounded-lg text-sm shadow-lg shadow-[#004F9F]/20 transition-all cursor-pointer"
      >
        เชื่อมต่อปฏิทิน Outlook
      </button>
    </div>
  );
}
