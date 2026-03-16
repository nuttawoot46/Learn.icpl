import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import {
  Plus,
  BookOpen,
  CheckCircle,
  FileText,
  GraduationCap,
} from "lucide-react";
import { ModuleListWithFilter } from "@/components/manager/module-list-with-filter";

export default function ManagerModulesPage() {
  const { user } = useAuth();

  const { data: modules, isLoading } = useQuery({
    queryKey: ["manager-modules", user!.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("modules")
        .select("*, training_tracks(id, title)")
        .eq("instructor_id", user!.id)
        .order("created_at", { ascending: false });
      return data || [];
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const allModules = modules || [];
  const publishedCount = allModules.filter((m) => m.status === "published").length;
  const draftCount = allModules.filter((m) => m.status === "draft").length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-3">
            <BookOpen className="w-7 h-7 text-[#004F9F]" />
            บทเรียนของฉัน
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            จัดการบทเรียนที่คุณสร้างทั้งหมด
          </p>
        </div>
        <Link
          to="/manager/modules/create"
          className="flex items-center gap-2 bg-[#004F9F] text-white font-bold text-sm px-5 py-2.5 rounded-lg hover:bg-[#004F9F]/90 shadow-lg shadow-[#004F9F]/20 transition-all"
        >
          <Plus className="w-5 h-5" />
          สร้างบทเรียนใหม่
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#004F9F]/10 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-[#004F9F]" />
            </div>
            <div>
              <p className="text-2xl font-bold">{allModules.length}</p>
              <p className="text-xs text-slate-500">บทเรียนทั้งหมด</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{publishedCount}</p>
              <p className="text-xs text-slate-500">เผยแพร่แล้ว</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
              <FileText className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{draftCount}</p>
              <p className="text-xs text-slate-500">แบบร่าง</p>
            </div>
          </div>
        </div>
      </div>

      {/* Module List */}
      {allModules.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 shadow-sm text-center">
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-2">ยังไม่มีบทเรียน</h3>
          <p className="text-sm text-slate-500 mb-6">
            เริ่มสร้างบทเรียนแรกของคุณเพื่อให้พนักงานเข้าถึงเนื้อหาฝึกอบรม
          </p>
          <Link
            to="/manager/modules/create"
            className="inline-flex items-center gap-2 bg-[#004F9F] text-white font-bold text-sm px-6 py-3 rounded-lg hover:bg-[#004F9F]/90 transition-all"
          >
            <Plus className="w-5 h-5" />
            สร้างบทเรียนแรก
          </Link>
        </div>
      ) : (
        <ModuleListWithFilter modules={allModules.map(mod => ({ ...mod, training_tracks: mod.training_tracks as unknown as { id: string; title: string } | null }))} />
      )}
    </div>
  );
}
