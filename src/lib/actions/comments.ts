import { supabase } from "@/lib/supabase";
import { createNotification } from "./notifications";

export async function addComment(data: {
  parentType: "assignment" | "ojt_submission" | "quiz_attempt" | "evidence";
  parentId: string;
  body: string;
  replyToId?: string;
}) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("comments").insert({
    author_id: user.id,
    parent_type: data.parentType,
    parent_id: data.parentId,
    body: data.body,
    reply_to_id: data.replyToId || null,
  });

  if (error) throw error;

  // Notify the other party
  if (data.parentType === "assignment") {
    const { data: assignment } = await supabase
      .from("assignments")
      .select("manager_id, employee_id")
      .eq("id", data.parentId)
      .single();

    if (assignment) {
      const recipientId =
        user.id === assignment.manager_id
          ? assignment.employee_id
          : assignment.manager_id;

      await createNotification({
        recipientId,
        senderId: user.id,
        type: "comment_new",
        title: "มีความคิดเห็นใหม่",
        message: data.body.slice(0, 100),
        relatedEntityType: "assignment",
        relatedEntityId: data.parentId,
        actionUrl: "/journey",
      });
    }
  }
}

export async function deleteComment(commentId: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  await supabase
    .from("comments")
    .delete()
    .eq("id", commentId)
    .eq("author_id", user.id);
}

export async function updateComment(commentId: string, body: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  await supabase
    .from("comments")
    .update({ body, is_edited: true })
    .eq("id", commentId)
    .eq("author_id", user.id);
}
