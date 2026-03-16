import { useState } from "react";
import { Link } from "react-router";
import { FilterBar } from "@/components/ui/filter-bar";
import {
  BookOpen,
  CheckCircle,
  Clock,
  ChevronRight,
  Video,
  Brain,
  FlaskConical,
  LayoutGrid,
  GraduationCap,
  History,
} from "lucide-react";

interface Module {
  id: string;
  title: string;
  description: string | null;
  type: string;
  duration_minutes: number | null;
  training_tracks: { id: string; title: string; icon: string } | null;
}

interface Progress {
  module_id: string;
  status: string;
  completion_percentage: number;
  last_accessed_at: string | null;
}

function TrackIcon({ icon, className }: { icon: string | null; className?: string }) {
  const iconMap: Record<string, React.ReactNode> = {
    menu_book: <BookOpen className={className} />,
    auto_stories: <BookOpen className={className} />,
    psychology: <Brain className={className} />,
    science: <FlaskConical className={className} />,
    category: <LayoutGrid className={className} />,
    school: <GraduationCap className={className} />,
  };
  return <>{iconMap[icon || "menu_book"] || <BookOpen className={className} />}</>;
}

const STATUS_OPTIONS = [
  { value: "completed", label: "เสร็จสิ้น" },
  { value: "in_progress", label: "กำลังเรียน" },
  { value: "not_started", label: "ยังไม่เริ่ม" },
];

const STATUS_CONFIG: Record<string, { badge: string; label: string }> = {
  completed: { badge: "bg-emerald-100 text-emerald-700", label: "เสร็จสิ้น" },
  in_progress: { badge: "bg-[#004F9F]/10 text-[#004F9F]", label: "กำลังเรียน" },
  not_started: { badge: "bg-slate-100 text-slate-500", label: "ยังไม่เริ่ม" },
};

function ModuleCard({ mod, status, pct }: { mod: Module; status: string; pct: number }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.not_started;
  return (
    <Link
      to={`/modules/${mod.id}`}
      className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md hover:border-[#004F9F]/20 transition-all group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {mod.type === "video" ? (
            <Video className="w-5 h-5 text-slate-400 group-hover:text-[#004F9F] transition-colors" />
          ) : (
            <BookOpen className="w-5 h-5 text-slate-400 group-hover:text-[#004F9F] transition-colors" />
          )}
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${config.badge}`}>
            {config.label}
          </span>
        </div>
        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#004F9F] transition-colors" />
      </div>
      <h3 className="font-bold text-slate-900 mb-1 group-hover:text-[#004F9F] transition-colors">
        {mod.title}
      </h3>
      <p className="text-xs text-slate-500 line-clamp-2 mb-3">{mod.description}</p>
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          {mod.duration_minutes} min
        </span>
        {status !== "not_started" && (
          <span className="font-bold text-[#004F9F]">{pct}%</span>
        )}
      </div>
      {status !== "not_started" && (
        <div className="w-full bg-slate-100 rounded-full h-1 mt-2 overflow-hidden">
          <div
            className={`h-full rounded-full ${status === "completed" ? "bg-emerald-500" : "bg-[#004F9F]"}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </Link>
  );
}

export function ModuleListWithFilter({
  modules,
  progress,
}: {
  modules: Module[];
  progress: Progress[];
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const progressMap = new Map(progress.map((p) => [p.module_id, p]));

  // Recently accessed: modules with last_accessed_at, sorted by most recent, max 4
  const recentModules = progress
    .filter((p) => p.last_accessed_at && p.status !== "completed")
    .sort((a, b) => new Date(b.last_accessed_at!).getTime() - new Date(a.last_accessed_at!).getTime())
    .slice(0, 4)
    .map((p) => modules.find((m) => m.id === p.module_id))
    .filter(Boolean) as Module[];

  // Filter modules
  const filteredModules = modules.filter((mod) => {
    const modProgress = progressMap.get(mod.id);
    const status = modProgress?.status || "not_started";

    if (search && !mod.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter && status !== statusFilter) return false;
    return true;
  });

  // Group filtered modules by track
  const trackGroups = new Map<string, { track: { id: string; title: string; icon: string }; modules: Module[] }>();
  filteredModules.forEach((mod) => {
    const track = mod.training_tracks;
    if (!track) return;
    if (!trackGroups.has(track.id)) {
      trackGroups.set(track.id, { track, modules: [] });
    }
    trackGroups.get(track.id)!.modules.push(mod);
  });

  // Stats
  const totalModules = modules.length;
  const completedCount = progress.filter((p) => p.status === "completed").length;
  const inProgressCount = progress.filter((p) => p.status === "in_progress").length;

  return (
    <>
      {/* Header Stats */}
      <div className="flex items-center gap-4 text-sm mb-8">
        <span className="flex items-center gap-1.5 text-slate-500">
          <BookOpen className="w-4 h-4" />
          {totalModules} บทเรียน
        </span>
        <span className="flex items-center gap-1.5 text-emerald-600">
          <CheckCircle className="w-4 h-4" />
          {completedCount} เสร็จสิ้น
        </span>
        <span className="flex items-center gap-1.5 text-[#004F9F]">
          <Clock className="w-4 h-4" />
          {inProgressCount} กำลังเรียน
        </span>
      </div>

      {/* Recently Accessed */}
      {recentModules.length > 0 && !search && !statusFilter && (
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <History className="w-5 h-5 text-slate-400" />
            <h2 className="text-lg font-bold text-slate-900">เข้าถึงล่าสุด</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentModules.map((mod) => {
              const modProgress = progressMap.get(mod.id);
              return (
                <ModuleCard
                  key={`recent-${mod.id}`}
                  mod={mod}
                  status={modProgress?.status || "not_started"}
                  pct={modProgress?.completion_percentage || 0}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* Search & Filter */}
      <FilterBar
        searchPlaceholder="ค้นหาบทเรียน..."
        statusOptions={STATUS_OPTIONS}
        onSearchChange={setSearch}
        onStatusChange={setStatusFilter}
        searchValue={search}
        statusValue={statusFilter}
      />

      {/* Modules grouped by track */}
      <div className="space-y-10">
        {Array.from(trackGroups.values()).map(({ track, modules: trackModules }) => (
          <section key={track.id}>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-[#004F9F]/10 rounded-lg">
                <TrackIcon icon={track.icon} className="w-5 h-5 text-[#004F9F]" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">{track.title}</h2>
                <p className="text-xs text-slate-500">{trackModules.length} บทเรียน</p>
              </div>
              <Link
                to={`/tracks/${track.id}`}
                className="ml-auto text-sm font-semibold text-[#004F9F] hover:underline flex items-center gap-1"
              >
                ดูหลักสูตร
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {trackModules.map((mod) => {
                const modProgress = progressMap.get(mod.id);
                return (
                  <ModuleCard
                    key={mod.id}
                    mod={mod}
                    status={modProgress?.status || "not_started"}
                    pct={modProgress?.completion_percentage || 0}
                  />
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {filteredModules.length === 0 && (search || statusFilter) && (
        <div className="text-center py-16">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">ไม่พบบทเรียนที่ตรงกับเงื่อนไข</p>
        </div>
      )}
    </>
  );
}
