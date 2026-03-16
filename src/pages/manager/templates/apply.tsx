import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { TemplateApplyWizard } from "@/components/templates/template-apply-wizard";
import { ArrowLeft } from "lucide-react";

export default function ApplyTemplatePage() {
  const { user } = useAuth();
  const location = useLocation();
  const basePath = location.pathname.startsWith("/admin") ? "/admin/templates" : "/manager/templates";

  const { data, isLoading } = useQuery({
    queryKey: ["template-apply-data"],
    queryFn: async () => {
      const [{ data: templates }, { data: employees }] = await Promise.all([
        supabase.from("onboarding_templates").select("*, onboarding_template_items(id, content_type, content_id, is_required, due_days_offset)").eq("is_active", true).order("title"),
        supabase.from("profiles").select("id, first_name, last_name, job_title, department, avatar_url").eq("role", "employee").order("first_name"),
      ]);
      return { templates: templates || [], employees: employees || [] };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  return (
    <div className="p-8 page-enter">
      <div className="max-w-4xl mx-auto">
        <Link
          to={basePath}
          className="flex items-center gap-2 text-slate-600 hover:text-[#004F9F] transition-colors group mb-6"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-semibold">กลับไปรายการเทมเพลต</span>
        </Link>

        <h1 className="text-2xl font-bold mb-2">Assign เทมเพลตให้พนักงาน</h1>
        <p className="text-sm text-slate-500 mb-8">
          เลือกเทมเพลตและพนักงาน เพื่อสร้างงานที่ต้องเรียนโดยอัตโนมัติ
        </p>

        <TemplateApplyWizard
          templates={data?.templates || []}
          employees={data?.employees || []}
        />
      </div>
    </div>
  );
}
