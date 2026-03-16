import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { ChevronRight } from "lucide-react";
import { EditModuleForm } from "@/components/manager/edit-module-form";

export default function EditModulePage() {
  const { moduleId } = useParams();
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["edit-module", moduleId, user!.id],
    queryFn: async () => {
      const [{ data: module }, { data: tracks }] = await Promise.all([
        supabase
          .from("modules")
          .select("*")
          .eq("id", moduleId!)
          .eq("instructor_id", user!.id)
          .single(),
        supabase
          .from("training_tracks")
          .select("id, title, description")
          .order("created_at"),
      ]);
      return { module, tracks: tracks || [] };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  if (!data?.module) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-slate-500">ไม่พบบทเรียน</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      <nav className="flex items-center gap-2 text-sm font-medium text-slate-500 mb-6">
        <Link to="/manager" className="hover:text-[#004F9F]">Manager</Link>
        <ChevronRight className="w-4 h-4" />
        <Link to="/manager/modules" className="hover:text-[#004F9F]">บทเรียน</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-900 font-semibold">แก้ไขบทเรียน</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">แก้ไขบทเรียน</h2>
          <p className="text-slate-500">แก้ไขเนื้อหาและการตั้งค่าของบทเรียน</p>
        </div>
      </div>

      <EditModuleForm module={data.module} tracks={data.tracks} />
    </div>
  );
}
