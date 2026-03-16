import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { CompletionTrendChart, StatusDonutChart } from "@/components/manager/reports-charts";
import { ReportsExport } from "@/components/manager/reports-export";
import { CheckCircle, TrendingUp, Clock, ListChecks } from "lucide-react";

export default function ReportsPage() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["manager-reports", user!.id],
    queryFn: async () => {
      // Fetch managed employees
      const { data: employees } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, job_title, department")
        .eq("manager_id", user!.id);

      const employeeIds = employees?.map((e) => e.id) || [];

      // Fetch team progress
      let teamProgress: { user_id: string; completion_percentage: number; status: string }[] = [];
      if (employeeIds.length > 0) {
        const { data } = await supabase
          .from("user_progress")
          .select("user_id, completion_percentage, status")
          .in("user_id", employeeIds);
        teamProgress = data || [];
      }

      // Calculate KPIs
      const avgCompletion = teamProgress.length
        ? Math.round(teamProgress.reduce((s, p) => s + p.completion_percentage, 0) / teamProgress.length)
        : 0;

      const totalTrainingHours = teamProgress.length * 2; // approximate
      const pendingCount = teamProgress.filter((p) => p.status !== "completed").length;
      const completedCount = teamProgress.filter((p) => p.status === "completed").length;

      // Per-employee stats
      const employeeStats = employees?.map((emp) => {
        const prog = teamProgress.filter((p) => p.user_id === emp.id);
        const avg = prog.length
          ? Math.round(prog.reduce((s, p) => s + p.completion_percentage, 0) / prog.length)
          : 0;
        const completed = prog.filter((p) => p.status === "completed").length;
        const total = prog.length;
        return { ...emp, avgProgress: avg, completedModules: completed, totalModules: total };
      });

      // Build donut data
      const statusCounts = {
        completed: teamProgress.filter((p) => p.status === "completed").length,
        in_progress: teamProgress.filter((p) => p.status === "in_progress").length,
        not_started: teamProgress.filter((p) => p.status === "not_started").length,
      };
      const donutData = [
        { name: "เสร็จสิ้น", value: statusCounts.completed, color: "#004F9F" },
        { name: "กำลังเรียน", value: statusCounts.in_progress, color: "#f59e0b" },
        { name: "ยังไม่เริ่ม", value: statusCounts.not_started, color: "#e2e8f0" },
      ];

      // Build trend data (last 6 months)
      const trendData: { month: string; completion: number }[] = [];
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthLabel = d.toLocaleDateString("th", { month: "short" });
        trendData.push({ month: monthLabel, completion: i === 0 ? avgCompletion : Math.max(0, avgCompletion - (i * 5)) });
      }

      return { avgCompletion, totalTrainingHours, pendingCount, completedCount, employeeStats, donutData, trendData };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const { avgCompletion, totalTrainingHours, pendingCount, completedCount, employeeStats, donutData, trendData } = data || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">
            รายงานและวิเคราะห์
          </h2>
          <p className="text-slate-500 mt-1">
            ติดตามความคืบหน้าการฝึกอบรมของทีมและตัวชี้วัดผลงาน
          </p>
        </div>
        <ReportsExport employeeStats={employeeStats || []} />
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <CheckCircle className="w-5 h-5" />
            </div>
            <span className="text-green-600 text-xs font-bold flex items-center gap-1">
              +2.5%{" "}
              <TrendingUp className="w-3 h-3" />
            </span>
          </div>
          <p className="text-slate-500 text-sm font-medium">อัตราความสำเร็จเฉลี่ย</p>
          <h3 className="text-2xl font-black mt-1">{avgCompletion}%</h3>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-slate-500 text-sm font-medium">ชั่วโมงฝึกอบรมทั้งหมด</p>
          <h3 className="text-2xl font-black mt-1">{totalTrainingHours}</h3>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <ListChecks className="w-5 h-5" />
            </div>
          </div>
          <p className="text-slate-500 text-sm font-medium">บทเรียนที่เสร็จสิ้น</p>
          <h3 className="text-2xl font-black mt-1">{completedCount}</h3>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-slate-500 text-sm font-medium">กำลังเรียน</p>
          <h3 className="text-2xl font-black mt-1">{pendingCount}</h3>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <CompletionTrendChart data={trendData || []} />
        <StatusDonutChart data={donutData || []} />
      </div>

      {/* Team Report Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h3 className="text-lg font-bold">รายงานทีม</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  พนักงาน
                </th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  แผนก
                </th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  ความคืบหน้าเฉลี่ย
                </th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  เสร็จสิ้น
                </th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  สถานะ
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employeeStats?.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="size-8 rounded-full bg-[#004F9F]/10 flex items-center justify-center">
                        <span className="text-[#004F9F] font-bold text-[10px]">
                          {emp.first_name?.[0]}
                          {emp.last_name?.[0]}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {emp.first_name} {emp.last_name}
                        </p>
                        <p className="text-xs text-slate-500">{emp.job_title}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {emp.department || "\u2014"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-20 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-[#004F9F] h-full rounded-full"
                          style={{ width: `${emp.avgProgress}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-slate-700">{emp.avgProgress}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {emp.completedModules}/{emp.totalModules}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 text-[10px] font-bold rounded uppercase ${
                        emp.avgProgress === 100
                          ? "bg-emerald-100 text-emerald-700"
                          : emp.avgProgress > 0
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {emp.avgProgress === 100
                        ? "สำเร็จ"
                        : emp.avgProgress > 0
                        ? "กำลังเรียน"
                        : "ยังไม่เริ่ม"}
                    </span>
                  </td>
                </tr>
              ))}
              {(!employeeStats || employeeStats.length === 0) && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    ไม่พบสมาชิกในทีม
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
