import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { supabase } from "@/lib/supabase";
import { Users, Library, CheckCircle, TrendingUp, Pencil, Check } from "lucide-react";

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: async () => {
      const [
        { count: totalUsers },
        { count: totalTracks },
        { count: totalModules },
        { count: publishedModules },
        { data: allProgress },
        { data: profiles },
        { data: recentActivity },
        { data: tracks },
      ] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("training_tracks").select("*", { count: "exact", head: true }),
        supabase.from("modules").select("*", { count: "exact", head: true }),
        supabase.from("modules").select("*", { count: "exact", head: true }).eq("status", "published"),
        supabase.from("user_progress").select("status, completion_percentage"),
        supabase.from("profiles").select("role"),
        supabase.from("activity_log").select("*, profiles:user_id(first_name, last_name)").order("created_at", { ascending: false }).limit(10),
        supabase.from("training_tracks").select("id, title, type, created_at").order("created_at", { ascending: false }).limit(5),
      ]);

      const completedCount = allProgress?.filter((p) => p.status === "completed").length || 0;
      const inProgressCount = allProgress?.filter((p) => p.status === "in_progress").length || 0;
      const avgCompletion = allProgress?.length
        ? Math.round(allProgress.reduce((s, p) => s + p.completion_percentage, 0) / allProgress.length)
        : 0;

      const roleCounts = {
        employee: profiles?.filter((p) => p.role === "employee").length || 0,
        manager: profiles?.filter((p) => p.role === "manager").length || 0,
        hr_admin: profiles?.filter((p) => p.role === "hr_admin").length || 0,
      };

      return {
        totalUsers: totalUsers || 0,
        totalTracks: totalTracks || 0,
        totalModules: totalModules || 0,
        publishedModules: publishedModules || 0,
        allProgressLength: allProgress?.length || 0,
        completedCount,
        inProgressCount,
        avgCompletion,
        roleCounts,
        recentActivity: recentActivity || [],
        tracks: tracks || [],
      };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const {
    totalUsers, totalTracks, totalModules, publishedModules,
    allProgressLength, completedCount, inProgressCount, avgCompletion,
    roleCounts, recentActivity, tracks,
  } = data || {
    totalUsers: 0, totalTracks: 0, totalModules: 0, publishedModules: 0,
    allProgressLength: 0, completedCount: 0, inProgressCount: 0, avgCompletion: 0,
    roleCounts: { employee: 0, manager: 0, hr_admin: 0 }, recentActivity: [], tracks: [],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            แดชบอร์ดผู้ดูแลระบบ HR
          </h1>
          <p className="text-slate-500 mt-1">
            ภาพรวมระบบและการจัดการเนื้อหา
          </p>
        </div>
        <Link
          to="/admin/content"
          className="flex items-center gap-2 px-4 py-2 bg-[#004F9F] text-white rounded-lg text-sm font-semibold hover:bg-[#004F9F]/90 transition-colors"
        >
          <Pencil className="w-4 h-4" />
          จัดการเนื้อหา
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-slate-500 text-sm font-medium">ผู้ใช้ทั้งหมด</p>
          <h3 className="text-2xl font-black mt-1">{totalUsers}</h3>
          <div className="flex gap-3 mt-2 text-xs text-slate-500">
            <span>{roleCounts.employee} พนักงาน</span>
            <span>{roleCounts.manager} ผู้จัดการ</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
              <Library className="w-5 h-5" />
            </div>
          </div>
          <p className="text-slate-500 text-sm font-medium">เนื้อหา</p>
          <h3 className="text-2xl font-black mt-1">{totalTracks} หลักสูตร</h3>
          <p className="text-xs text-slate-500 mt-1">
            เผยแพร่ {publishedModules} / {totalModules} บทเรียน
          </p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-slate-500 text-sm font-medium">ความสำเร็จเฉลี่ย</p>
          <h3 className="text-2xl font-black mt-1">{avgCompletion}%</h3>
          <p className="text-xs text-slate-500 mt-1">
            {completedCount} เสร็จสิ้น, {inProgressCount} กำลังเรียน
          </p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-slate-500 text-sm font-medium">บันทึกความคืบหน้าทั้งหมด</p>
          <h3 className="text-2xl font-black mt-1">{allProgressLength}</h3>
          <p className="text-xs text-slate-500 mt-1">จากผู้ใช้ทั้งหมด</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Training Tracks */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">หลักสูตรฝึกอบรม</h2>
            <Link to="/admin/content" className="text-[#004F9F] text-sm font-bold hover:underline">
              ดูทั้งหมด
            </Link>
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">หลักสูตร</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">ประเภท</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">สร้างเมื่อ</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tracks.map((track) => {
                    const typeColors: Record<string, string> = {
                      required: "bg-red-100 text-red-700",
                      optional: "bg-amber-100 text-amber-700",
                      departmental: "bg-blue-100 text-blue-700",
                    };
                    return (
                      <tr key={track.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900">
                          {track.title}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-[10px] font-bold rounded uppercase ${typeColors[track.type] || "bg-slate-100 text-slate-500"}`}>
                            {track.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                          {new Date(track.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <Link
                            to="/admin/content"
                            className="text-[#004F9F] text-xs font-bold px-3 py-1.5 rounded-lg border border-[#004F9F]/20 hover:bg-[#004F9F]/10 transition-colors"
                          >
                            จัดการ
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                  {tracks.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                        ยังไม่มีหลักสูตรฝึกอบรม
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900">กิจกรรมล่าสุด</h2>
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="space-y-4">
              {recentActivity.map((activity) => {
                const profile = activity.profiles as { first_name: string; last_name: string } | null;
                return (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className="size-5 flex items-center justify-center rounded-full bg-[#004F9F] ring-4 ring-white mt-0.5">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-slate-700">
                        <strong>{profile?.first_name} {profile?.last_name}</strong>
                      </p>
                      <p className="text-xs text-slate-500">{activity.description}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {new Date(activity.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                );
              })}
              {recentActivity.length === 0 && (
                <p className="text-sm text-slate-400 text-center">ไม่มีกิจกรรมล่าสุด</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
