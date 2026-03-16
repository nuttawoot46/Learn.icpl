import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { JourneyBoard } from "@/components/journey/journey-board";

export default function JourneyPage() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["journey", user!.id],
    queryFn: async () => {
      // Fetch assignments first (other queries depend on this)
      const { data: assignments } = await supabase
        .from("assignments")
        .select("*")
        .eq("employee_id", user!.id)
        .order("assigned_at", { ascending: false });

      const moduleIds = (assignments?.filter((a) => a.content_type === "module") || []).map((a) => a.content_id);
      const trackIds = (assignments?.filter((a) => a.content_type === "track") || []).map((a) => a.content_id);
      const assignmentIds = assignments?.map((a) => a.id) || [];

      // Fetch all dependent data in parallel
      const [
        { data: modules },
        { data: tracks },
        { data: progress },
        { data: quizzes },
        { data: evidence },
      ] = await Promise.all([
        moduleIds.length > 0
          ? supabase
              .from("modules")
              .select("id, title, type, duration_minutes, video_url, track_id, training_tracks(title)")
              .in("id", moduleIds)
          : Promise.resolve({ data: [] as never[] }),
        trackIds.length > 0
          ? supabase.from("training_tracks").select("id, title, type, icon").in("id", trackIds)
          : Promise.resolve({ data: [] as never[] }),
        supabase
          .from("user_progress")
          .select("module_id, track_id, status, completion_percentage")
          .eq("user_id", user!.id),
        moduleIds.length > 0
          ? supabase.from("quizzes").select("module_id, id").in("module_id", moduleIds).eq("is_active", true)
          : Promise.resolve({ data: [] as never[] }),
        assignmentIds.length > 0
          ? supabase.from("evidence_uploads").select("assignment_id, status").in("assignment_id", assignmentIds)
          : Promise.resolve({ data: [] as never[] }),
      ]);

      return { assignments, modules, tracks, progress, quizzes, evidence };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const { assignments, modules, tracks, progress, quizzes, evidence } = data || {};

  // Build journey items
  const journeyItems = (assignments || []).map((assignment) => {
    let title = "";
    let contentType: "video" | "interactive" | "assessment" | "track" = "track";
    let moduleId: string | null = null;
    let durationMinutes = 0;
    let hasQuiz = false;

    if (assignment.content_type === "module") {
      const mod = modules?.find((m) => m.id === assignment.content_id);
      title = mod?.title || "Unknown Module";
      contentType = (mod?.type as "video" | "interactive" | "assessment") || "video";
      moduleId = mod?.id || null;
      durationMinutes = mod?.duration_minutes || 0;
      hasQuiz = quizzes?.some((q) => q.module_id === assignment.content_id) || false;
    } else {
      const track = tracks?.find((t) => t.id === assignment.content_id);
      title = track?.title || "Unknown Track";
      contentType = "track";
    }

    // Determine status
    let status: "request" | "done" | "no_need" = "request";
    if (assignment.status === "not_required") {
      status = "no_need";
    } else if (assignment.status === "completed") {
      status = "done";
    } else {
      // Check progress
      const prog = progress?.find(
        (p) =>
          (assignment.content_type === "module" && p.module_id === assignment.content_id) ||
          (assignment.content_type === "track" && p.track_id === assignment.content_id)
      );
      if (prog?.status === "completed") {
        status = "done";
      }
    }

    // Evidence status
    const assignmentEvidence = evidence?.filter((e) => e.assignment_id === assignment.id) || [];
    const hasApprovedEvidence = assignmentEvidence.some((e) => e.status === "approved");
    const hasPendingEvidence = assignmentEvidence.some((e) => e.status === "pending");

    return {
      id: assignment.id,
      title,
      status,
      contentType,
      moduleId,
      assignmentContentType: assignment.content_type as "track" | "module",
      contentId: assignment.content_id,
      dueDate: assignment.due_date,
      durationMinutes,
      hasQuiz,
      hasApprovedEvidence,
      hasPendingEvidence,
      evidenceCount: assignmentEvidence.length,
      assignedAt: assignment.assigned_at,
    };
  });

  // Stats
  const totalRequired = journeyItems.filter((i) => i.status !== "no_need").length;
  const completed = journeyItems.filter((i) => i.status === "done").length;
  const progressPct = totalRequired > 0 ? Math.round((completed / totalRequired) * 100) : 0;

  return (
    <div className="p-8 page-enter">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">เส้นทางการเรียนรู้</h1>
          <p className="text-sm text-slate-500 mt-1">
            รายการทั้งหมดที่ต้องเรียนรู้ในช่วงเริ่มงาน
          </p>
        </div>

        {/* Progress Overview */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-slate-500">ความคืบหน้ารวม</p>
              <p className="text-3xl font-bold text-[#004F9F]">{progressPct}%</p>
            </div>
            <div className="flex gap-6 text-center">
              <div>
                <p className="text-2xl font-bold text-amber-600">
                  {journeyItems.filter((i) => i.status === "request").length}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">ต้องเรียน</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-emerald-600">{completed}</p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">เสร็จแล้ว</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-400">
                  {journeyItems.filter((i) => i.status === "no_need").length}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">ไม่ต้องเรียน</p>
              </div>
            </div>
          </div>
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#004F9F] rounded-full transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Board */}
        <JourneyBoard items={journeyItems} />
      </div>
    </div>
  );
}
