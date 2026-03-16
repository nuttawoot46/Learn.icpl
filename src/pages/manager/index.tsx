import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { Download, Plus, BarChart3, Clock, AlertCircle, Users } from "lucide-react";

export default function ManagerDashboardPage() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["manager-dashboard", user!.id],
    queryFn: async () => {
      // Fetch managed employees first (needed for dependent queries)
      const { data: employees } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, job_title, avatar_url")
        .eq("manager_id", user!.id);

      const employeeIds = employees?.map((e) => e.id) || [];

      // Fetch dependent and independent data in parallel
      const [teamProgressResult, { data: tracks }] = await Promise.all([
        employeeIds.length > 0
          ? supabase.from("user_progress").select("user_id, completion_percentage, status, track_id").in("user_id", employeeIds)
          : Promise.resolve({ data: [] as { user_id: string; completion_percentage: number; status: string; track_id: string }[] }),
        supabase.from("training_tracks").select("id, title"),
      ]);

      const teamProgress = teamProgressResult.data || [];
      const trackMap = new Map(tracks?.map((t) => [t.id, t.title]) || []);

      // Calculate per-employee progress
      const employeeProgress = employees?.map((emp) => {
        const empProg = teamProgress.filter((p) => p.user_id === emp.id);
        const avgPct = empProg.length
          ? Math.round(empProg.reduce((s, p) => s + p.completion_percentage, 0) / empProg.length)
          : 0;
        const currentTrackId = empProg.find((p) => p.status === "in_progress")?.track_id;
        return {
          ...emp,
          avgProgress: avgPct,
          currentTrack: currentTrackId ? trackMap.get(currentTrackId) : "Not Started",
        };
      });

      // Calculate average completion
      const avgCompletion = teamProgress.length
        ? Math.round(teamProgress.reduce((s, p) => s + p.completion_percentage, 0) / teamProgress.length)
        : 0;

      return {
        employees,
        employeeProgress,
        avgCompletion,
      };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const { employees, employeeProgress, avgCompletion } = data || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-slate-900 text-3xl font-extrabold tracking-tight">
            แดชบอร์ดผู้จัดการ
          </h1>
          <p className="text-slate-500 text-base">
            ภาพรวมการฝึกอบรมของทีม
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/manager/reports"
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors"
          >
            <Download className="w-[18px] h-[18px]" /> ส่งออกรายงาน
          </Link>
          <Link
            to="/manager/assignments"
            className="flex items-center gap-2 px-4 py-2 bg-[#004F9F] text-white rounded-lg text-sm font-semibold hover:bg-[#004F9F]/90 transition-colors"
          >
            <Plus className="w-[18px] h-[18px]" /> มอบหมายหลักสูตร
          </Link>
        </div>
      </div>

      {/* Metrics Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <div className="flex flex-col gap-4 rounded-xl p-6 bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider">
              ค่าเฉลี่ยความสำเร็จของทีม
            </p>
            <BarChart3 className="w-5 h-5 text-[#004F9F]" />
          </div>
          <div className="flex items-end gap-3">
            <p className="text-slate-900 text-3xl font-bold leading-none">{avgCompletion}%</p>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="bg-[#004F9F] h-full rounded-full"
              style={{ width: `${avgCompletion}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-xl p-6 bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider">
              สมาชิกในทีม
            </p>
            <Users className="w-5 h-5 text-blue-500" />
          </div>
          <div className="flex items-end gap-3">
            <p className="text-slate-900 text-3xl font-bold leading-none">
              {employees?.length || 0}
            </p>
            <span className="text-slate-500 text-sm font-medium">พนักงาน</span>
          </div>
          <Link
            to="/manager/assignments"
            className="text-[#004F9F] text-xs font-bold text-left hover:underline"
          >
            จัดการการมอบหมาย
          </Link>
        </div>
      </div>

      <div>
        {/* Team Progress Table */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-slate-900 text-xl font-bold leading-tight">ความคืบหน้าของทีม</h2>
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                      พนักงาน
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                      หลักสูตรปัจจุบัน
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                      ความคืบหน้า
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">
                      จัดการ
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employeeProgress?.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="size-8 rounded-full bg-[#004F9F]/10 border border-[#004F9F]/20 flex items-center justify-center overflow-hidden">
                            {emp.avatar_url ? (
                              <img
                                src={emp.avatar_url}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-[#004F9F] font-bold text-[10px]">
                                {emp.first_name?.[0]}
                                {emp.last_name?.[0]}
                              </span>
                            )}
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
                        {emp.currentTrack}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-24 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-[#004F9F] h-full rounded-full"
                              style={{ width: `${emp.avgProgress}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-700">
                            {emp.avgProgress}%
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <Link
                          to={`/manager/employees/${emp.id}`}
                          className="text-[#004F9F] text-xs font-bold px-3 py-1.5 rounded-lg border border-[#004F9F]/20 hover:bg-[#004F9F]/10 transition-colors"
                        >
                          ตรวจสอบ
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {(!employeeProgress || employeeProgress.length === 0) && (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                        ไม่พบสมาชิกในทีม พนักงานจะแสดงที่นี่เมื่อโปรไฟล์ของพวกเขากำหนดคุณเป็นหัวหน้า
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
