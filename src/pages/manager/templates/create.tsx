import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { TemplateCreateForm } from "@/components/templates/template-create-form";
import { ArrowLeft } from "lucide-react";

export default function CreateTemplatePage() {
  const { user } = useAuth();
  const location = useLocation();
  const basePath = location.pathname.startsWith("/admin") ? "/admin/templates" : "/manager/templates";

  const { data, isLoading } = useQuery({
    queryKey: ["template-create-data"],
    queryFn: async () => {
      const [{ data: tracks }, { data: modules }, { data: profiles }] = await Promise.all([
        supabase.from("training_tracks").select("id, title, type").order("title"),
        supabase.from("modules").select("id, title, track_id, type, duration_minutes, training_tracks(title)").eq("status", "published").order("sequence"),
        supabase.from("profiles").select("job_title, department").not("job_title", "is", null),
      ]);

      const jobTitles = [...new Set(profiles?.map((p) => p.job_title).filter(Boolean))] as string[];
      const departments = [...new Set(profiles?.map((p) => p.department).filter(Boolean))] as string[];

      return {
        tracks: tracks || [],
        modules: (modules || []).map((m) => ({
          ...m,
          training_tracks: m.training_tracks as unknown as { title: string } | null,
        })),
        jobTitles,
        departments,
      };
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

        <h1 className="text-2xl font-bold mb-2">สร้างเทมเพลตออนบอร์ด</h1>
        <p className="text-sm text-slate-500 mb-8">
          กำหนดหลักสูตรที่พนักงานใหม่ในตำแหน่งนี้ต้องเรียน
        </p>

        <TemplateCreateForm
          tracks={data?.tracks || []}
          modules={data?.modules || []}
          jobTitles={data?.jobTitles || []}
          departments={data?.departments || []}
        />
      </div>
    </div>
  );
}
