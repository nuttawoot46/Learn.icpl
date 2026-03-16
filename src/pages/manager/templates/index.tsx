import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { UserPlus, Plus, ClipboardList, Briefcase, Building2, List } from "lucide-react";

export default function TemplatesPage() {
  const { user } = useAuth();
  const location = useLocation();
  const basePath = location.pathname.startsWith("/admin") ? "/admin/templates" : "/manager/templates";

  const { data: templates, isLoading } = useQuery({
    queryKey: ["onboarding-templates"],
    queryFn: async () => {
      const { data } = await supabase
        .from("onboarding_templates")
        .select("*, onboarding_template_items(id)")
        .order("created_at", { ascending: false });
      return data;
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  return (
    <div className="p-8 page-enter">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">เทมเพลตออนบอร์ด</h1>
            <p className="text-sm text-slate-500 mt-1">
              สร้างเทมเพลตสำหรับแต่ละตำแหน่ง เพื่อ Assign ให้พนักงานใหม่ได้ทันที
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              to={`${basePath}/apply`}
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2.5 px-5 rounded-lg text-sm flex items-center gap-2 transition-colors"
            >
              <UserPlus className="w-5 h-5" />
              Assign พนักงาน
            </Link>
            <Link
              to={`${basePath}/create`}
              className="bg-[#004F9F] hover:bg-[#004F9F]/90 text-white font-bold py-2.5 px-5 rounded-lg text-sm flex items-center gap-2 transition-all"
            >
              <Plus className="w-5 h-5" />
              สร้างเทมเพลต
            </Link>
          </div>
        </div>

        {/* Template Grid */}
        {!templates || templates.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
            <ClipboardList className="w-12 h-12 text-slate-300 mb-3 mx-auto" />
            <p className="text-slate-500 font-medium mb-2">ยังไม่มีเทมเพลต</p>
            <p className="text-sm text-slate-400 mb-6">
              สร้างเทมเพลตเพื่อกำหนดหลักสูตรสำหรับแต่ละตำแหน่ง
            </p>
            <Link
              to={`${basePath}/create`}
              className="inline-flex items-center gap-2 bg-[#004F9F] text-white font-bold py-2.5 px-5 rounded-lg text-sm hover:bg-[#004F9F]/90 transition-all"
            >
              <Plus className="w-5 h-5" />
              สร้างเทมเพลตแรก
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((t) => {
              const itemCount = (t.onboarding_template_items as { id: string }[])?.length || 0;
              return (
                <Link
                  key={t.id}
                  to={`${basePath}/${t.id}`}
                  className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-[#004F9F]/30 transition-all group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="bg-[#004F9F]/10 p-2.5 rounded-lg">
                      <ClipboardList className="w-5 h-5 text-[#004F9F]" />
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        t.is_active
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {t.is_active ? "ใช้งาน" : "ปิดใช้งาน"}
                    </span>
                  </div>

                  <h3 className="font-bold text-lg mb-1 group-hover:text-[#004F9F] transition-colors">
                    {t.title}
                  </h3>

                  {t.description && (
                    <p className="text-sm text-slate-500 mb-3 line-clamp-2">{t.description}</p>
                  )}

                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1">
                      <Briefcase className="w-3 h-3" />
                      {t.job_title}
                    </span>
                    {t.department && (
                      <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1">
                        <Building2 className="w-3 h-3" />
                        {t.department}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-400 pt-3 border-t border-slate-100">
                    <List className="w-4 h-4" />
                    {itemCount} รายการ
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
