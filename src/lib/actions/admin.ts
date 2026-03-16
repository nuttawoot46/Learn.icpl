import { supabase } from "@/lib/supabase";

export async function createTrack(data: {
  title: string;
  description: string;
  type: string;
  icon: string;
}) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("training_tracks").insert({
    title: data.title,
    description: data.description,
    type: data.type,
    icon: data.icon,
    created_by: user.id,
  });

  if (error) throw error;
}

export async function deleteTrack(trackId: string) {
  const { error } = await supabase
    .from("training_tracks")
    .delete()
    .eq("id", trackId);

  if (error) throw error;
}

export async function deleteModule(moduleId: string) {
  const { error } = await supabase
    .from("modules")
    .delete()
    .eq("id", moduleId);

  if (error) throw error;
}

export async function toggleModuleStatus(moduleId: string, currentStatus: string) {
  const newStatus = currentStatus === "published" ? "draft" : "published";

  const { error } = await supabase
    .from("modules")
    .update({ status: newStatus })
    .eq("id", moduleId);

  if (error) throw error;
}
