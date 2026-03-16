import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { Route, Clock, CheckCircle, BookOpen, GraduationCap } from "lucide-react";

export default function TracksListPage() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["tracks", user!.id],
    queryFn: async () => {
      const [{ data: tracks }, { data: progress }, { data: modules }] =
        await Promise.all([
          supabase.from("training_tracks").select("*").order("created_at"),
          supabase
            .from("user_progress")
            .select("track_id, module_id, completion_percentage, status")
            .eq("user_id", user!.id),
          supabase.from("modules").select("id, track_id").eq("status", "published"),
        ]);
      return { tracks, progress, modules };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const { tracks, progress, modules } = data || {};

  const moduleCountByTrack = new Map<string, number>();
  modules?.forEach((m) => {
    moduleCountByTrack.set(m.track_id, (moduleCountByTrack.get(m.track_id) || 0) + 1);
  });

  const trackTypeLabels: Record<string, { label: string; style: string }> = {
    required: { label: "บังคับ", style: "bg-red-100 text-red-600" },
    optional: { label: "ไม่บังคับ", style: "bg-amber-100 text-amber-600" },
    departmental: { label: "ตามแผนก", style: "bg-blue-100 text-blue-600" },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            การฝึกอบรมของฉัน
          </h1>
          <p className="text-slate-500 mt-1">
            เรียกดูและเรียนต่อหลักสูตรฝึกอบรมที่ได้รับมอบหมาย
          </p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">หลักสูตรทั้งหมด</p>
            <Route className="w-5 h-5 text-[#004F9F]" />
          </div>
          <p className="text-2xl font-black text-slate-900">{tracks?.length || 0}</p>
        </div>
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">กำลังเรียน</p>
            <Clock className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-slate-900">
            {new Set(progress?.filter((p) => p.status === "in_progress").map((p) => p.track_id)).size}
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">เสร็จสิ้น</p>
            <CheckCircle className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-slate-900">
            {
              tracks?.filter((t) => {
                const trackModules = modules?.filter((m) => m.track_id === t.id) || [];
                const trackProgress = progress?.filter((p) => p.track_id === t.id) || [];
                return (
                  trackModules.length > 0 &&
                  trackProgress.length >= trackModules.length &&
                  trackProgress.every((p) => p.status === "completed")
                );
              }).length || 0
            }
          </p>
        </div>
      </div>

      {/* Track Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tracks?.map((track) => {
          const trackProgress = progress?.filter((p) => p.track_id === track.id) || [];
          const totalModules = moduleCountByTrack.get(track.id) || 0;
          const completedModules = trackProgress.filter((p) => p.status === "completed").length;
          const avgProgress = trackProgress.length
            ? Math.round(trackProgress.reduce((s, p) => s + p.completion_percentage, 0) / totalModules)
            : 0;
          const allComplete = totalModules > 0 && completedModules >= totalModules;
          const typeConfig = trackTypeLabels[track.type] || trackTypeLabels.optional;

          return (
            <Link
              key={track.id}
              to={`/tracks/${track.id}`}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden group hover:shadow-lg hover:border-[#004F9F]/20 transition-all"
            >
              {/* Image */}
              <div className="h-40 bg-slate-200 relative overflow-hidden">
                {track.image_url && (
                  <img
                    src={track.image_url}
                    alt=""
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                )}
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider ${typeConfig.style}`}>
                    {typeConfig.label}
                  </span>
                  {allComplete && (
                    <span className="px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider bg-emerald-100 text-emerald-600">
                      เสร็จสิ้น
                    </span>
                  )}
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-start gap-3 mb-3">
                  <div className="p-2 bg-[#004F9F]/10 rounded-lg shrink-0">
                    <BookOpen className="w-5 h-5 text-[#004F9F]" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 group-hover:text-[#004F9F] transition-colors">
                      {track.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {totalModules} บทเรียน
                    </p>
                  </div>
                </div>
                <p className="text-sm text-slate-500 line-clamp-2 mb-4">{track.description}</p>

                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-500">
                      {completedModules}/{totalModules} เสร็จสิ้น
                    </span>
                    <span className={allComplete ? "text-emerald-500" : "text-[#004F9F]"}>
                      {avgProgress}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${allComplete ? "bg-emerald-500" : "bg-[#004F9F]"}`}
                      style={{ width: `${avgProgress}%` }}
                    />
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {(!tracks || tracks.length === 0) && (
        <div className="text-center py-16">
          <GraduationCap className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">ยังไม่มีหลักสูตรฝึกอบรม</p>
        </div>
      )}
    </div>
  );
}
