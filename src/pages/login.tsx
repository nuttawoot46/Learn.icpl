import { useSearchParams, Navigate } from "react-router";
import { useAuth } from "@/context/auth-context";
import { supabase } from "@/lib/supabase";
import { GraduationCap, HelpCircle, Shield, AlertCircle, Info } from "lucide-react";

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const error = searchParams.get("error");
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="loader" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/home" replace />;
  }

  const handleSignIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "azure",
      options: {
        redirectTo: `${window.location.origin}/home`,
        scopes: "email profile openid Calendars.ReadWrite offline_access",
      },
    });
  };

  return (
    <div className="flex w-full h-screen">
      {/* Left Side: Visual Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#004F9F]">
        <div
          className="absolute inset-0 z-0 opacity-40 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAJfdpNZt9x7rS9YC2fQOB6fGkgYOebLEA4H-psazu91ej8V14LN5mWL5qVwz5zzZmJ1SPBRxxBgT1qBiMxLk1h3LV2-sLYjnuJUWNSu5ppm3K1_EYADm6U4cDV5xJsXk6FzSNkaFo-Z5U5qtZUYeX79a8ud7ZNkzrGoquOnpgpCCx3n-3TpQj8dyOAgPtPEc_PbiWn5-LPOVxw7Md7KKfpCt1MHsPYkM-0GjzUtQNwlI8p_e4CcC8IR2fvIpjUUtP2lDvJb0WN_z0')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#004F9F]/80 to-[#004F9F]/40 z-10" />
        <div className="relative z-20 flex flex-col justify-center px-20 text-white">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-12">
              <div className="p-2 bg-white/10 rounded-lg backdrop-blur-md">
                <GraduationCap className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">EduPulse LMS</h2>
            </div>
            <div className="max-w-md">
              <h1 className="text-5xl font-black mb-8 leading-tight">
                ยกระดับศักยภาพองค์กรของคุณ
              </h1>
              <p className="text-xl font-light italic opacity-90 border-l-4 border-white/40 pl-6 py-2 leading-relaxed">
                &ldquo;วิธีเดียวที่จะทำงานที่ยอดเยี่ยมได้คือการรักในสิ่งที่ทำ และไม่หยุดเรียนรู้&rdquo;
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side: Login Panel */}
      <div className="w-full lg:w-1/2 flex flex-col bg-white px-8 sm:px-16 lg:px-24 justify-between py-12">
        {/* Mobile Logo */}
        <div className="lg:hidden flex items-center gap-2 mb-8">
          <div className="bg-[#004F9F] rounded-lg p-2 text-white">
            <GraduationCap className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            EduPulse LMS
          </span>
        </div>

        <div className="hidden lg:block" />

        {/* Login Form Area */}
        <div className="max-w-md w-full mx-auto">
          <div className="text-left mb-10">
            <h2 className="text-3xl font-black text-slate-900 mb-3">
              ยินดีต้อนรับกลับมา!
            </h2>
            <p className="text-slate-500 text-lg">
              กรุณาเข้าสู่ระบบเพื่อเริ่มต้นการเรียนรู้ของคุณ
            </p>
          </div>
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-700">เข้าสู่ระบบไม่สำเร็จ</p>
                <p className="text-xs text-red-600 mt-0.5">{decodeURIComponent(error)}</p>
              </div>
            </div>
          )}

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
        </div>

        {/* Footer Links */}
        <footer className="mt-auto">
          <div className="flex flex-col sm:flex-row justify-center lg:justify-start items-center gap-6 pt-12">
            <a
              className="flex items-center gap-2 text-slate-500 hover:text-[#004F9F] transition-colors text-sm font-semibold"
              href="#"
            >
              <HelpCircle className="w-5 h-5" />
              ศูนย์ช่วยเหลือ
            </a>
            <div className="hidden sm:block w-1.5 h-1.5 rounded-full bg-slate-300" />
            <a
              className="flex items-center gap-2 text-slate-500 hover:text-[#004F9F] transition-colors text-sm font-semibold"
              href="#"
            >
              <Shield className="w-5 h-5" />
              นโยบายความเป็นส่วนตัว
            </a>
          </div>
          <div className="mt-8 text-center lg:text-left">
            <p className="text-xs text-slate-400">
              &copy; 2024 EduPulse LMS. ขับเคลื่อนการเติบโตผ่านการเรียนรู้ดิจิทัล
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
