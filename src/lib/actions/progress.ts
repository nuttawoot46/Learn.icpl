import { supabase } from "@/lib/supabase";

export async function markModuleComplete(moduleId: string, trackId: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  await supabase.from("user_progress").upsert(
    {
      user_id: user.id,
      module_id: moduleId,
      track_id: trackId,
      status: "completed",
      completion_percentage: 100,
      completed_at: new Date().toISOString(),
    },
    { onConflict: "user_id,module_id" }
  );

  // Log activity
  const { data: module } = await supabase
    .from("modules")
    .select("title")
    .eq("id", moduleId)
    .single();

  await supabase.from("activity_log").insert({
    user_id: user.id,
    event_type: "module_completed",
    related_entity_type: "module",
    related_entity_id: moduleId,
    description: `Completed "${module?.title || "module"}"`,
  });
}

export async function updateVideoProgress(
  moduleId: string,
  trackId: string,
  seconds: number,
  percentage: number
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from("user_progress").upsert(
    {
      user_id: user.id,
      module_id: moduleId,
      track_id: trackId,
      status: "in_progress",
      completion_percentage: Math.min(percentage, 99),
      video_progress_seconds: seconds,
      last_accessed_at: new Date().toISOString(),
    },
    { onConflict: "user_id,module_id" }
  );
}
