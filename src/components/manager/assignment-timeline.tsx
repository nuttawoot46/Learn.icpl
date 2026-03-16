import { completeMilestone } from "@/lib/actions/modules";
import { useTransition } from "react";
import { Route, BookOpen } from "lucide-react";

interface Milestone {
  id: string;
  title: string;
  due_date: string;
  status: string;
  completed_at: string | null;
  sequence: number;
}

interface ModuleWithTimeline {
  id: string;
  title: string;
  trackTitle: string;
  milestones: Milestone[];
}

export function AssignmentTimeline({
  modules,
}: {
  modules: ModuleWithTimeline[];
}) {
  const today = new Date().toISOString().split("T")[0];

  if (modules.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center">
        <Route className="w-9 h-9 text-slate-300 mb-2 mx-auto" />
        <p className="text-sm text-slate-400">
          ยังไม่มีบทเรียนที่มีเป้าหมาย เพิ่มเป้าหมายเมื่อสร้างบทเรียนฝึกอบรม
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {modules.map((mod) => {
        const completedCount = mod.milestones.filter(
          (m) => m.status === "completed"
        ).length;
        const totalCount = mod.milestones.length;
        const progressPct =
          totalCount > 0
            ? Math.round((completedCount / totalCount) * 100)
            : 0;

        return (
          <div
            key={mod.id}
            className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
          >
            {/* Header */}
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#004F9F]/10 rounded-full flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-[#004F9F]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-slate-500">{mod.trackTitle}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase">
                    เป้าหมาย
                  </p>
                  <p className="text-sm font-black text-[#004F9F]">
                    {completedCount}/{totalCount}
                  </p>
                </div>
                <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#004F9F] rounded-full transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Milestones */}
            <div className="p-5">
              <div className="flex gap-2 overflow-x-auto pb-2">
                {mod.milestones
                  .sort((x, y) => x.sequence - y.sequence)
                  .map((m, idx) => {
                    const isCompleted = m.status === "completed";
                    const isOverdue =
                      m.status !== "completed" && m.due_date < today;

                    return (
                      <MilestoneChip
                        key={m.id}
                        milestone={m}
                        isCompleted={isCompleted}
                        isOverdue={isOverdue}
                        isLast={idx === mod.milestones.length - 1}
                      />
                    );
                  })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function MilestoneChip({
  milestone,
  isCompleted,
  isOverdue,
  isLast,
}: {
  milestone: Milestone;
  isCompleted: boolean;
  isOverdue: boolean;
  isLast: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  const handleComplete = () => {
    startTransition(async () => {
      await completeMilestone(milestone.id);
    });
  };

  let chipClass = "border-slate-200 bg-slate-50";
  let dotClass = "bg-slate-300";
  let lineClass = "bg-slate-200";

  if (isCompleted) {
    chipClass = "border-emerald-200 bg-emerald-50";
    dotClass = "bg-emerald-500";
    lineClass = "bg-emerald-300";
  } else if (isOverdue) {
    chipClass = "border-red-200 bg-red-50";
    dotClass = "bg-red-500";
    lineClass = "bg-red-200";
  }

  return (
    <div className="flex items-center shrink-0">
      <div className={`rounded-lg border p-3 min-w-[160px] ${chipClass}`}>
        <div className="flex items-center gap-2 mb-1">
          <div className={`w-2.5 h-2.5 rounded-full ${dotClass}`} />
          <span className="text-xs font-bold text-slate-700 truncate">
            {milestone.title}
          </span>
        </div>
        <p className="text-[10px] text-slate-500 ml-[18px]">
          {new Date(milestone.due_date).toLocaleDateString("th", {
            month: "short",
            day: "numeric",
          })}
          {isCompleted && (
            <span className="ml-1 text-emerald-600 font-medium">
              ✓
            </span>
          )}
          {isOverdue && (
            <span className="ml-1 text-red-600 font-medium">เลยกำหนด</span>
          )}
        </p>
        {!isCompleted && (
          <button
            type="button"
            onClick={handleComplete}
            disabled={isPending}
            className="mt-2 ml-[18px] text-[10px] font-bold text-[#004F9F] hover:underline disabled:opacity-50"
          >
            {isPending ? "กำลังบันทึก..." : "เสร็จสิ้น"}
          </button>
        )}
      </div>
      {!isLast && <div className={`w-6 h-0.5 shrink-0 ${lineClass}`} />}
    </div>
  );
}
