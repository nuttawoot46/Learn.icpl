import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { ModuleList } from "@/components/tracks/module-list";
import { ChevronRight, List, Clock, CheckCircle, Calendar } from "lucide-react";

export default function TrackViewPage() {
  const { trackId } = useParams();
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["track", trackId, user!.id],
    queryFn: async () => {
      // Fetch track details
      const { data: track } = await supabase
        .from("training_tracks")
        .select("*")
        .eq("id", trackId!)
        .single();

      if (!track) throw new Error("Track not found");

      // Fetch modules and progress in parallel
      const [{ data: modules }, { data: progress }] = await Promise.all([
        supabase
          .from("modules")
          .select("id, title, type, duration_minutes, category")
          .eq("track_id", trackId!)
          .eq("status", "published")
          .order("sequence"),
        supabase
          .from("user_progress")
          .select("module_id, status, completion_percentage")
          .eq("user_id", user!.id)
          .eq("track_id", trackId!),
      ]);

      return { track, modules, progress };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const { track, modules, progress } = data || {};

  if (!track) return <div className="text-center py-16"><p className="text-slate-500">ไม่พบหลักสูตร</p></div>;

  const progressMap: Record<string, { module_id: string; status: string }> = {};
  progress?.forEach((p) => {
    progressMap[p.module_id] = p;
  });

  // Calculate overall progress
  const totalModules = modules?.length || 0;
  const completedModules = progress?.filter((p) => p.status === "completed").length || 0;
  const overallProgress = totalModules > 0
    ? Math.round(
        (progress?.reduce((sum, p) => sum + p.completion_percentage, 0) || 0) / totalModules
      )
    : 0;

  // Count filters
  const inProgressCount = progress?.filter((p) => p.status === "in_progress").length || 0;

  // Check if this track has categorized modules (OJT)
  const hasCategories = modules?.some((m) => m.category != null) || false;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <Link to="/home" className="hover:text-[#004F9F] transition-colors">
          หน้าหลัก
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-900 font-medium">{track.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar / Filters */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
              ตัวกรอง
            </h3>
            <nav className="space-y-1">
              <div className="flex items-center justify-between px-3 py-2 bg-[#004F9F]/10 text-[#004F9F] font-semibold rounded-lg">
                <span className="flex items-center gap-3">
                  <List className="w-5 h-5" />
                  บทเรียนทั้งหมด
                </span>
                <span className="text-xs bg-[#004F9F]/20 px-2 py-0.5 rounded-full">
                  {totalModules}
                </span>
              </div>
              <div className="flex items-center justify-between px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg transition-all cursor-pointer">
                <span className="flex items-center gap-3">
                  <Clock className="w-5 h-5" />
                  กำลังเรียน
                </span>
                <span className="text-xs bg-slate-100 px-2 py-0.5 rounded-full">
                  {inProgressCount}
                </span>
              </div>
              <div className="flex items-center justify-between px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg transition-all cursor-pointer">
                <span className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5" />
                  เสร็จสิ้น
                </span>
                <span className="text-xs bg-slate-100 px-2 py-0.5 rounded-full">
                  {completedModules}
                </span>
              </div>
            </nav>
          </div>

          {/* OJT: Book session link */}
          {hasCategories && (
            <Link
              to="/ojt/book"
              className="flex items-center gap-3 bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:border-[#004F9F]/30 transition-all group"
            >
              <div className="p-2.5 bg-[#004F9F]/10 rounded-lg group-hover:bg-[#004F9F]/20 transition-colors">
                <Calendar className="w-5 h-5 text-[#004F9F]" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">จองเซสชัน OJT</p>
                <p className="text-xs text-slate-500">นัดหมายกับหัวหน้าของคุณ</p>
              </div>
            </Link>
          )}
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-8">
          {/* Track Overview Header */}
          <section className="bg-white rounded-xl p-8 shadow-sm border border-slate-200">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="flex-1 space-y-4">
                <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none">
                  {track.title}
                </h1>
                <p className="text-slate-600 text-lg max-w-2xl">{track.description}</p>
              </div>
              <div className="w-full md:w-64 space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-sm font-bold text-slate-900">ความคืบหน้าโดยรวม</span>
                  <span className="text-2xl font-black text-[#004F9F]">{overallProgress}%</span>
                </div>
                <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#004F9F] rounded-full transition-all duration-500"
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  เสร็จสิ้น {completedModules} จาก {totalModules} บทเรียน
                </p>
              </div>
            </div>
          </section>

          {/* Module List with optional OJT tabs */}
          <ModuleList
            modules={modules || []}
            progressMap={progressMap}
            hasCategories={hasCategories}
          />
        </div>
      </div>
    </div>
  );
}
