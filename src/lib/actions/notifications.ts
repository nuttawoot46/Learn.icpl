import { supabase } from "@/lib/supabase";

export async function createNotification(data: {
  recipientId: string;
  senderId?: string;
  type: string;
  title: string;
  message?: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
  actionUrl?: string;
}) {
  await supabase.from("notifications").insert({
    recipient_id: data.recipientId,
    sender_id: data.senderId || null,
    type: data.type,
    title: data.title,
    message: data.message || null,
    related_entity_type: data.relatedEntityType || null,
    related_entity_id: data.relatedEntityId || null,
    action_url: data.actionUrl || null,
  });
}

export async function getNotifications(limit = 20, offset = 0) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("notifications")
    .select("*, sender:sender_id(first_name, last_name, avatar_url)")
    .eq("recipient_id", user.id)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  return data || [];
}

export async function getUnreadCount() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return 0;

  const { count } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("recipient_id", user.id)
    .eq("is_read", false);

  return count || 0;
}

export async function markAsRead(notificationId: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("id", notificationId)
    .eq("recipient_id", user.id);
}

export async function markAllAsRead() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("recipient_id", user.id)
    .eq("is_read", false);
}
