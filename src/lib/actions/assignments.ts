import { supabase } from "@/lib/supabase";

export async function createAssignment(data: {
  employeeIds: string[];
  contentType: "track" | "module";
  contentId: string;
  dueDate?: string;
}) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const assignments = data.employeeIds.map((employeeId) => ({
    manager_id: user.id,
    employee_id: employeeId,
    content_type: data.contentType,
    content_id: data.contentId,
    ...(data.dueDate ? { due_date: data.dueDate } : {}),
    status: "assigned" as const,
  }));

  const { error } = await supabase.from("assignments").insert(assignments);

  if (error) throw error;

  // Initialize progress records for track assignments
  if (data.contentType === "track") {
    const { data: modules } = await supabase
      .from("modules")
      .select("id")
      .eq("track_id", data.contentId)
      .eq("status", "published");

    if (modules) {
      for (const employeeId of data.employeeIds) {
        const progressRecords = modules.map((m) => ({
          user_id: employeeId,
          module_id: m.id,
          track_id: data.contentId,
          status: "not_started" as const,
          completion_percentage: 0,
        }));
        await supabase
          .from("user_progress")
          .upsert(progressRecords, { onConflict: "user_id,module_id", ignoreDuplicates: true });
      }
    }
  }
}
