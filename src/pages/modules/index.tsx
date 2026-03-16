import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { ModuleListWithFilter } from "@/components/modules/module-list-with-filter";
import { Play } from "lucide-react";

export default function ModulesListPage() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["modules", user!.id],
    queryFn: async () => {
      const [{ data: modules }, { data: progress }] = await Promise.all([
        supabase.from("modules").select("id, title, description, type, duration_minutes, training_tracks(id, title, icon)").eq("status", "published").order("sequence"),
        supabase.from("user_progress").select("module_id, status, completion_percentage, last_accessed_at").eq("user_id", user!.id),
      ]);
      return { modules, progress };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const { modules, progress } = data || {};

  const safeModules = (modules || []).map((m) => ({
    id: m.id,
    title: m.title,
    description: m.description,
    type: m.type,
    duration_minutes: m.duration_minutes,
    training_tracks: m.training_tracks as unknown as { id: string; title: string; icon: string } | null,
  }));

  const safeProgress = (progress || []).map((p) => ({
    module_id: p.module_id,
    status: p.status,
    completion_percentage: p.completion_percentage,
    last_accessed_at: p.last_accessed_at,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Header */}
      <div className="mb-2">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">บทเรียนทั้งหมด</h1>
        <p className="text-slate-500 mt-1">เรียกดูบทเรียนทั้งหมดในทุกหลักสูตร</p>
      </div>

      {safeModules.length > 0 ? (
        <ModuleListWithFilter modules={safeModules} progress={safeProgress} />
      ) : (
        <div className="text-center py-16">
          <Play className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">ยังไม่มีบทเรียน</p>
        </div>
      )}
    </div>
  );
}
