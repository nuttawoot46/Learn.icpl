import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { FileQuestion, CheckCircle, XCircle, ChevronRight } from "lucide-react";

export default function QuizResultsPage() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["manager-quiz-results", user!.id],
    queryFn: async () => {
      // Fetch managed employees
      const { data: employees } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, job_title")
        .eq("manager_id", user!.id);

      const employeeIds = employees?.map((e) => e.id) || [];

      // Fetch quiz attempts from team
      let attempts: {
        id: string;
        user_id: string;
        score_percentage: number;
        passed: boolean;
        completed_at: string;
        attempt_number: number;
        quizzes: { title: string; module_id: string; pass_score_percentage: number } | null;
      }[] = [];

      if (employeeIds.length > 0) {
        const { data } = await supabase
          .from("quiz_attempts")
          .select("id, user_id, score_percentage, passed, completed_at, attempt_number, quizzes:quiz_id(title, module_id, pass_score_percentage)")
          .in("user_id", employeeIds)
          .order("completed_at", { ascending: false })
          .limit(50);
        attempts = (data || []).map((a) => ({
          ...a,
          quizzes: a.quizzes as unknown as { title: string; module_id: string; pass_score_percentage: number } | null,
        }));
      }

      return { employees: employees || [], attempts };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const { employees, attempts } = data || { employees: [], attempts: [] };
  const employeeMap = new Map(employees.map((e) => [e.id, e]));
  const passedCount = attempts.filter((a) => a.passed).length;
  const failedCount = attempts.filter((a) => !a.passed).length;
  const avgScore = attempts.length
    ? Math.round(attempts.reduce((s, a) => s + a.score_percentage, 0) / attempts.length)
    : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      <nav className="flex items-center gap-2 text-sm font-medium text-slate-500 mb-6">
        <Link to="/manager" className="hover:text-[#004F9F]">แดชบอร์ด</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-900 font-semibold">ผลแบบทดสอบ</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 flex items-center gap-3">
            <FileQuestion className="w-8 h-8 text-[#004F9F]" />
            ผลแบบทดสอบของทีม
          </h1>
          <p className="text-slate-500">ดูผลการทำแบบทดสอบของสมาชิกในทีม</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm text-center">
          <p className="text-3xl font-bold text-[#004F9F]">{attempts.length}</p>
          <p className="text-xs text-slate-500 mt-1">การสอบทั้งหมด</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm text-center">
          <p className="text-3xl font-bold text-emerald-600">{passedCount}</p>
          <p className="text-xs text-slate-500 mt-1">ผ่าน</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm text-center">
          <p className="text-3xl font-bold text-red-600">{failedCount}</p>
          <p className="text-xs text-slate-500 mt-1">ไม่ผ่าน</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm text-center">
          <p className="text-3xl font-bold text-slate-700">{avgScore}%</p>
          <p className="text-xs text-slate-500 mt-1">คะแนนเฉลี่ย</p>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">พนักงาน</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">แบบทดสอบ</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">ครั้งที่</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">คะแนน</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">เกณฑ์ผ่าน</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">ผลลัพธ์</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">วันที่</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {attempts.map((a) => {
                const emp = employeeMap.get(a.user_id);
                return (
                  <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#004F9F]/10 flex items-center justify-center">
                          <span className="text-[#004F9F] font-bold text-[10px]">
                            {emp?.first_name?.[0]}{emp?.last_name?.[0]}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{emp?.first_name} {emp?.last_name}</p>
                          <p className="text-xs text-slate-500">{emp?.job_title}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 max-w-[200px] truncate">
                      {a.quizzes?.title || "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 text-center">
                      {a.attempt_number}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-bold text-slate-900">{Math.round(a.score_percentage)}%</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      {a.quizzes?.pass_score_percentage || 70}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {a.passed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                          <CheckCircle className="w-3.5 h-3.5" />
                          ผ่าน
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 bg-red-50 px-2.5 py-1 rounded-full">
                          <XCircle className="w-3.5 h-3.5" />
                          ไม่ผ่าน
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500">
                      {new Date(a.completed_at).toLocaleDateString("th", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                  </tr>
                );
              })}
              {attempts.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    ยังไม่มีข้อมูลการทำแบบทดสอบ
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
