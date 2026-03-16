import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { MilestoneActions } from "@/components/timeline/milestone-actions";
import { ChevronRight, Route as RouteIcon, BookOpen, Check } from "lucide-react";

interface MilestoneRow {
  id: string;
  title: string;
  due_date: string;
  status: string;
  completed_at: string | null;
  sequence: number;
}

interface ModuleWithMilestones {
  id: string;
  title: string;
  track_id: string;
  training_tracks: { title: string } | null;
  module_milestones: MilestoneRow[];
}

export default function EmployeeTimelinePage() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["timeline", user!.id],
    queryFn: async () => {
      // Fetch modules that the employee has progress on (assigned modules)
      const { data: progressRecords } = await supabase
        .from("user_progress")
        .select("module_id, track_id")
        .eq("user_id", user!.id);

      const moduleIds = progressRecords?.map((p) => p.module_id) || [];

      // Fetch modules with their milestones
      let modulesWithMilestones: ModuleWithMilestones[] = [];
      if (moduleIds.length > 0) {
        const { data } = await supabase
          .from("modules")
          .select(
            "id, title, track_id, training_tracks:track_id(title), module_milestones(id, title, due_date, status, completed_at, sequence)"
          )
          .in("id", moduleIds)
          .order("sequence");

        modulesWithMilestones = ((data as unknown as ModuleWithMilestones[]) || []).filter(
          (m) => m.module_milestones && m.module_milestones.length > 0
        );
      }

      return { modulesWithMilestones };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const { modulesWithMilestones } = data || { modulesWithMilestones: [] };

  // Group by track
  const grouped = new Map<
    string,
    { trackTitle: string; modules: ModuleWithMilestones[] }
  >();
  for (const mod of modulesWithMilestones) {
    const trackId = mod.track_id;
    if (!grouped.has(trackId)) {
      grouped.set(trackId, {
        trackTitle: mod.training_tracks?.title || "Training Track",
        modules: [],
      });
    }
    grouped.get(trackId)!.modules.push(mod);
  }

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <Link to="/home" className="hover:text-[#004F9F] transition-colors">
          หน้าหลัก
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-900 font-medium">ไทม์ไลน์ของฉัน</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            ไทม์ไลน์ของฉัน
          </h1>
          <p className="text-slate-500">
            ติดตามเป้าหมายและจุดตรวจสอบของการฝึกอบรม
          </p>
        </div>
      </div>

      {grouped.size === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
          <RouteIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-700 mb-2">ยังไม่มีเป้าหมาย</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            เมื่อบทเรียนของคุณมีการกำหนดเป้าหมาย จะแสดงที่นี่เป็นไทม์ไลน์
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {Array.from(grouped.entries()).map(([trackId, group]) => (
            <div key={trackId} className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 px-1">
                <RouteIcon className="w-5 h-5 text-[#004F9F]" />
                {group.trackTitle}
              </h2>

              {group.modules.map((mod) => {
                const milestones = [...mod.module_milestones].sort(
                  (a, b) => a.sequence - b.sequence
                );
                const completedCount = milestones.filter(
                  (m) => m.status === "completed"
                ).length;
                const totalCount = milestones.length;
                const progressPct = Math.round(
                  (completedCount / totalCount) * 100
                );

                return (
                  <div
                    key={mod.id}
                    className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
                  >
                    {/* Module header */}
                    <div className="p-6 border-b border-slate-100">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-slate-400" />
                            {mod.title}
                          </h3>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="text-xs font-semibold text-slate-500">
                              ความคืบหน้า
                            </p>
                            <p className="text-lg font-black text-[#004F9F]">
                              {completedCount}/{totalCount}
                            </p>
                          </div>
                          <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#004F9F] rounded-full transition-all"
                              style={{ width: `${progressPct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Timeline milestones */}
                    <div className="p-6">
                      <div className="relative">
                        {/* Vertical line */}
                        <div className="absolute left-[19px] top-0 bottom-0 w-0.5 bg-slate-200" />

                        <div className="space-y-6">
                          {milestones.map((m, idx) => {
                            const isCompleted = m.status === "completed";
                            const isOverdue =
                              m.status !== "completed" && m.due_date < today;
                            const isCurrent =
                              !isCompleted &&
                              !isOverdue &&
                              idx ===
                                milestones.findIndex(
                                  (ms) => ms.status !== "completed"
                                );

                            let dotClass =
                              "bg-slate-200 border-slate-300 text-slate-400";
                            let statusLabel = "กำลังจะถึง";
                            let statusBadge = "bg-slate-100 text-slate-500";

                            if (isCompleted) {
                              dotClass =
                                "bg-emerald-500 border-emerald-500 text-white";
                              statusLabel = "เสร็จสิ้น";
                              statusBadge = "bg-emerald-100 text-emerald-700";
                            } else if (isOverdue) {
                              dotClass =
                                "bg-red-500 border-red-500 text-white";
                              statusLabel = "เลยกำหนด";
                              statusBadge = "bg-red-100 text-red-700";
                            } else if (isCurrent) {
                              dotClass =
                                "bg-[#004F9F] border-[#004F9F] text-white ring-4 ring-[#004F9F]/20";
                              statusLabel = "ปัจจุบัน";
                              statusBadge = "bg-[#004F9F]/10 text-[#004F9F]";
                            }

                            return (
                              <div
                                key={m.id}
                                className="relative flex gap-4 items-start"
                              >
                                {/* Dot */}
                                <div
                                  className={`relative z-10 w-10 h-10 rounded-full border-2 flex items-center justify-center shrink-0 ${dotClass}`}
                                >
                                  {isCompleted ? (
                                    <Check className="w-4 h-4" />
                                  ) : (
                                    <span className="text-xs font-bold">
                                      {idx + 1}
                                    </span>
                                  )}
                                </div>

                                {/* Content */}
                                <div
                                  className={`flex-1 p-4 rounded-lg border ${
                                    isCurrent
                                      ? "border-[#004F9F]/30 bg-[#004F9F]/5"
                                      : "border-slate-100 bg-slate-50"
                                  }`}
                                >
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                    <div>
                                      <h4 className="text-sm font-bold text-slate-900">
                                        {m.title}
                                      </h4>
                                      <p className="text-xs text-slate-500 mt-0.5">
                                        กำหนด:{" "}
                                        {new Date(
                                          m.due_date
                                        ).toLocaleDateString("th", {
                                          month: "short",
                                          day: "numeric",
                                          year: "numeric",
                                        })}
                                        {m.completed_at && (
                                          <span className="ml-2 text-emerald-600">
                                            — เสร็จสิ้นเมื่อ{" "}
                                            {new Date(
                                              m.completed_at
                                            ).toLocaleDateString("th", {
                                              month: "short",
                                              day: "numeric",
                                            })}
                                          </span>
                                        )}
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span
                                        className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded ${statusBadge}`}
                                      >
                                        {statusLabel}
                                      </span>
                                      {!isCompleted && (
                                        <MilestoneActions
                                          milestoneId={m.id}
                                        />
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
