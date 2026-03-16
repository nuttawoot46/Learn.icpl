import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { AssignmentWizard } from "@/components/manager/assignment-wizard";
import { DeadlineBadge } from "@/components/ui/deadline-badge";

export default function AssignmentsPage() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["manager-assignments", user!.id],
    queryFn: async () => {
      const [{ data: employees }, { data: tracks }, { data: assignments }] = await Promise.all([
        supabase.from("profiles").select("id, first_name, last_name").eq("manager_id", user!.id),
        supabase.from("training_tracks").select("id, title, modules(id, title, status, type)").order("created_at"),
        supabase.from("assignments").select("*, profiles:employee_id(first_name, last_name), training_tracks:content_id(title)").eq("manager_id", user!.id).order("created_at", { ascending: false }).limit(20),
      ]);

      // Build tracks with modules (only published modules)
      const tracksWithModules = (tracks || []).map((t) => ({
        id: t.id,
        title: t.title,
        modules: ((t.modules as { id: string; title: string; status: string; type: string }[]) || [])
          .filter((m) => m.status === "published"),
      }));

      return { employees: employees || [], tracksWithModules, assignments };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const { employees, tracksWithModules, assignments } = data || {};

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            มอบหมายการฝึกอบรม
          </h1>
          <p className="text-slate-500">มอบหมายหลักสูตรหรือบทเรียนให้กับสมาชิกในทีม</p>
        </div>
      </div>

      {/* Assignment Wizard */}
      <div className="mb-10">
        <AssignmentWizard employees={employees || []} tracks={tracksWithModules || []} />
      </div>

      {/* Recent Assignments Table */}
      <section>
        <div className="flex items-center justify-between mb-4 px-2">
          <h2 className="text-lg font-bold">การมอบหมายล่าสุด</h2>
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
                    เนื้อหา
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    วันครบกำหนด
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    สถานะ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assignments?.map((a) => {
                  const emp = a.profiles as {
                    first_name: string;
                    last_name: string;
                  } | null;
                  const trackData = a.training_tracks as { title: string } | null;
                  const statusColors: Record<string, string> = {
                    assigned: "bg-blue-100 text-blue-700",
                    in_progress: "bg-amber-100 text-amber-700",
                    completed: "bg-emerald-100 text-emerald-700",
                    overdue: "bg-red-100 text-red-700",
                  };
                  return (
                    <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                        {emp?.first_name} {emp?.last_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        {trackData?.title || a.content_type}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          <span className="text-sm text-slate-500">
                            {a.due_date ? new Date(a.due_date).toLocaleDateString("th", { day: "numeric", month: "short", year: "numeric" }) : "-"}
                          </span>
                          {a.due_date && <DeadlineBadge dueDate={a.due_date} status={a.status} />}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 text-[10px] font-bold rounded uppercase ${
                            statusColors[a.status] || "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {(!assignments || assignments.length === 0) && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                      ยังไม่มีการมอบหมาย ใช้เครื่องมือด้านบนเพื่อสร้างการมอบหมายแรก
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
