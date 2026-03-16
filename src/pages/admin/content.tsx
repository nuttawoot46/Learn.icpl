import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { supabase } from "@/lib/supabase";
import { ContentManager } from "@/components/admin/content-manager";
import { ChevronRight, Route, PlayCircle } from "lucide-react";

export default function AdminContentPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-content"],
    queryFn: async () => {
      const [{ data: tracks }, { data: modules }] = await Promise.all([
        supabase.from("training_tracks").select("id, title, description, type, icon").order("created_at"),
        supabase.from("modules").select("id, title, type, status, duration_minutes, sequence, track_id").order("sequence"),
      ]);

      // Group modules by track
      const tracksWithModules = tracks?.map((track) => ({
        ...track,
        modules: modules?.filter((m) => m.track_id === track.id) || [],
      })) || [];

      return { tracks: tracks || [], modules: modules || [], tracksWithModules };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const { tracks, modules, tracksWithModules } = data || { tracks: [], modules: [], tracksWithModules: [] };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <Link to="/admin" className="hover:text-[#004F9F] transition-colors">ผู้ดูแลระบบ</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-900 font-medium">จัดการเนื้อหา</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            จัดการเนื้อหา
          </h1>
          <p className="text-slate-500 mt-1">
            จัดการหลักสูตร บทเรียน และทรัพยากรการเรียนรู้
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <span className="flex items-center gap-1.5">
            <Route className="w-4 h-4" />
            {tracks.length} หลักสูตร
          </span>
          <span className="flex items-center gap-1.5">
            <PlayCircle className="w-4 h-4" />
            {modules.length} บทเรียน
          </span>
        </div>
      </div>

      <ContentManager tracks={tracksWithModules} />
    </div>
  );
}
