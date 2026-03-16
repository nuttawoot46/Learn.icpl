import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { ChevronRight, BookOpen, CheckCircle, Clock, Circle, ArrowLeft } from "lucide-react";

export default function EmployeeProgressPage() {
  const { employeeId } = useParams();
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["employee-progress", employeeId, user!.id],
    queryFn: async () => {
      // Verify this employee belongs to this manager
      const { data: employee } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, job_title, department, avatar_url")
        .eq("id", employeeId!)
        .eq("manager_id", user!.id)
        .single();

      if (!employee) return { employee: null, progress: [], assignments: [], quizAttempts: [] };

      // Fetch progress, assignments, and quiz attempts in parallel
      const [{ data: progress }, { data: assignments }, { data: quizAttempts }] = await Promise.all([
        supabase.from("user_progress").select("*, modules:module_id(id, title, type, video_url, training_tracks:track_id(title))").eq("user_id", employeeId!),
        supabase.from("assignments").select("id, content_type, content_id, status, due_date, created_at").eq("employee_id", employeeId!).eq("manager_id", user!.id).order("created_at", { ascending: false }),
        supabase.from("quiz_attempts").select("id, score_percentage, passed, completed_at, quizzes:quiz_id(title, module_id)").eq("user_id", employeeId!).order("completed_at", { ascending: false }),
      ]);

      return { employee, progress: progress || [], assignments: assignments || [], quizAttempts: quizAttempts || [] };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const { employee, progress: allProgress, assignments, quizAttempts } = data || { employee: null, progress: [], assignments: [], quizAttempts: [] };

  if (!employee) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-slate-500">ไม่พบพนักงาน</p>
      </div>
    );
  }

  const completedCount = allProgress.filter((p) => p.status === "completed").length;
  const inProgressCount = allProgress.filter((p) => p.status === "in_progress").length;
  const avgCompletion = allProgress.length
    ? Math.round(allProgress.reduce((s, p) => s + p.completion_percentage, 0) / allProgress.length)
    : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Back + Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm font-medium text-slate-500 mb-6">
        <Link to="/manager" className="hover:text-[#004F9F] flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" />
          แดชบอร์ด
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-900 font-semibold">{employee.first_name} {employee.last_name}</span>
      </nav>

      {/* Employee Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm mb-8">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#004F9F]/10 border border-[#004F9F]/20 flex items-center justify-center overflow-hidden shrink-0">
            {employee.avatar_url ? (
              <img src={employee.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-[#004F9F] font-bold text-lg">
                {employee.first_name?.[0]}{employee.last_name?.[0]}
              </span>
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{employee.first_name} {employee.last_name}</h1>
            <p className="text-sm text-slate-500">{employee.job_title} {employee.department ? `\u2022 ${employee.department}` : ""}</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm text-center">
          <p className="text-3xl font-bold text-[#004F9F]">{avgCompletion}%</p>
          <p className="text-xs text-slate-500 mt-1">ความคืบหน้าเฉลี่ย</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm text-center">
          <p className="text-3xl font-bold text-emerald-600">{completedCount}</p>
          <p className="text-xs text-slate-500 mt-1">เสร็จสิ้น</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm text-center">
          <p className="text-3xl font-bold text-amber-600">{inProgressCount}</p>
          <p className="text-xs text-slate-500 mt-1">กำลังเรียน</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm text-center">
          <p className="text-3xl font-bold text-slate-600">{allProgress.length}</p>
          <p className="text-xs text-slate-500 mt-1">บทเรียนทั้งหมด</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Module Progress */}
        <div className="lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#004F9F]" />
            ความคืบหน้ารายบทเรียน
          </h2>
          <div className="space-y-3">
            {allProgress.length > 0 ? allProgress.map((p) => {
              const mod = p.modules as unknown as { id: string; title: string; type: string; training_tracks: { title: string } | null } | null;
              const statusIcon = p.status === "completed" ? (
                <CheckCircle className="w-5 h-5 text-emerald-500" />
              ) : p.status === "in_progress" ? (
                <Clock className="w-5 h-5 text-amber-500" />
              ) : (
                <Circle className="w-5 h-5 text-slate-300" />
              );
              const statusLabel = p.status === "completed" ? "เสร็จสิ้น" : p.status === "in_progress" ? "กำลังเรียน" : "ยังไม่เริ่ม";
              const statusColor = p.status === "completed" ? "bg-emerald-50 text-emerald-700" : p.status === "in_progress" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500";

              return (
                <div key={p.module_id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    {statusIcon}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{mod?.title || "บทเรียน"}</p>
                      <p className="text-xs text-slate-500">{mod?.training_tracks?.title || ""}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${statusColor}`}>
                      {statusLabel}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-[#004F9F] h-full rounded-full transition-all" style={{ width: `${p.completion_percentage}%` }} />
                    </div>
                    <span className="text-xs font-bold text-slate-600 w-10 text-right">{p.completion_percentage}%</span>
                  </div>
                </div>
              );
            }) : (
              <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm text-center">
                <p className="text-sm text-slate-400">ยังไม่มีข้อมูลความคืบหน้า</p>
              </div>
            )}
          </div>
        </div>

        {/* Quiz Attempts */}
        <div>
          <h2 className="text-lg font-bold text-slate-900 mb-4">ผลแบบทดสอบ</h2>
          <div className="space-y-3">
            {quizAttempts && quizAttempts.length > 0 ? quizAttempts.map((qa) => {
              const quiz = qa.quizzes as unknown as { title: string; module_id: string } | null;
              return (
                <div key={qa.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                  <p className="text-sm font-bold text-slate-900 truncate">{quiz?.title || "แบบทดสอบ"}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-slate-500">
                      {new Date(qa.completed_at).toLocaleDateString("th", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold">{Math.round(qa.score_percentage)}%</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${qa.passed ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
                        {qa.passed ? "ผ่าน" : "ไม่ผ่าน"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            }) : (
              <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm text-center">
                <p className="text-sm text-slate-400">ยังไม่มีการทำแบบทดสอบ</p>
              </div>
            )}
          </div>

          {/* Recent Assignments */}
          <h2 className="text-lg font-bold text-slate-900 mb-4 mt-8">การมอบหมายล่าสุด</h2>
          <div className="space-y-3">
            {assignments && assignments.length > 0 ? assignments.slice(0, 5).map((a) => {
              const statusColors: Record<string, string> = {
                assigned: "bg-blue-50 text-blue-700",
                in_progress: "bg-amber-50 text-amber-700",
                completed: "bg-emerald-50 text-emerald-700",
              };
              return (
                <div key={a.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      {new Date(a.created_at).toLocaleDateString("th", { day: "numeric", month: "short" })}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${statusColors[a.status] || "bg-slate-100 text-slate-500"}`}>
                      {a.status}
                    </span>
                  </div>
                </div>
              );
            }) : (
              <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm text-center">
                <p className="text-sm text-slate-400">ยังไม่มีการมอบหมาย</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
