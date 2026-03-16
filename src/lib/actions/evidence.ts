import { supabase } from "@/lib/supabase";
import { createNotification } from "./notifications";

export async function uploadEvidence(formData: FormData) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const assignmentId = formData.get("assignmentId") as string;
  const description = formData.get("description") as string;
  const file = formData.get("file") as File;

  if (!file || !assignmentId) throw new Error("Missing required fields");

  // Upload file to Supabase Storage
  const fileExt = file.name.split(".").pop();
  const filePath = `${user.id}/${assignmentId}/${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from("evidence")
    .upload(filePath, file);

  if (uploadError) throw uploadError;

  // Get public URL
  const { data: urlData } = supabase.storage
    .from("evidence")
    .getPublicUrl(filePath);

  // Insert evidence record
  const { error } = await supabase.from("evidence_uploads").insert({
    user_id: user.id,
    assignment_id: assignmentId,
    file_name: file.name,
    file_type: file.type,
    file_url: urlData.publicUrl,
    file_size_bytes: file.size,
    description: description || null,
    status: "pending",
  });

  if (error) throw error;

  // Notify manager
  const { data: assignment } = await supabase
    .from("assignments")
    .select("manager_id")
    .eq("id", assignmentId)
    .single();

  if (assignment) {
    await createNotification({
      recipientId: assignment.manager_id,
      senderId: user.id,
      type: "submission_pending",
      title: "มีหลักฐานใหม่รอตรวจสอบ",
      message: `พนักงานส่งหลักฐานสำหรับงานที่มอบหมาย`,
      relatedEntityType: "assignment",
      relatedEntityId: assignmentId,
      actionUrl: "/manager",
    });
  }
}

export async function approveEvidence(evidenceId: string, comment?: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: evidence } = await supabase
    .from("evidence_uploads")
    .select("user_id, assignment_id")
    .eq("id", evidenceId)
    .single();

  await supabase
    .from("evidence_uploads")
    .update({
      status: "approved",
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      review_comment: comment || null,
    })
    .eq("id", evidenceId);

  if (evidence) {
    await createNotification({
      recipientId: evidence.user_id,
      senderId: user.id,
      type: "submission_approved",
      title: "หลักฐานได้รับการอนุมัติ",
      message: comment || "หลักฐานของคุณผ่านการตรวจสอบแล้ว",
      relatedEntityType: "evidence",
      relatedEntityId: evidenceId,
      actionUrl: "/journey",
    });
  }
}

export async function rejectEvidence(evidenceId: string, comment: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: evidence } = await supabase
    .from("evidence_uploads")
    .select("user_id, assignment_id")
    .eq("id", evidenceId)
    .single();

  await supabase
    .from("evidence_uploads")
    .update({
      status: "rejected",
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      review_comment: comment,
    })
    .eq("id", evidenceId);

  if (evidence) {
    await createNotification({
      recipientId: evidence.user_id,
      senderId: user.id,
      type: "submission_rejected",
      title: "หลักฐานไม่ผ่านการตรวจสอบ",
      message: comment,
      relatedEntityType: "evidence",
      relatedEntityId: evidenceId,
      actionUrl: "/journey",
    });
  }
}

export async function deleteEvidence(evidenceId: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Get file path first
  const { data: evidence } = await supabase
    .from("evidence_uploads")
    .select("file_url")
    .eq("id", evidenceId)
    .eq("user_id", user.id)
    .single();

  if (evidence?.file_url) {
    // Extract path from URL
    const urlParts = evidence.file_url.split("/evidence/");
    if (urlParts[1]) {
      await supabase.storage.from("evidence").remove([urlParts[1]]);
    }
  }

  await supabase
    .from("evidence_uploads")
    .delete()
    .eq("id", evidenceId)
    .eq("user_id", user.id);
}
