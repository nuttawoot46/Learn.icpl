import { supabase } from "@/lib/supabase";
import { createNotification } from "./notifications";

export async function createArticle(formData: FormData) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const title = formData.get("title") as string;
  const contentType = formData.get("contentType") as string;
  const content = formData.get("content") as string;
  const externalUrl = formData.get("externalUrl") as string;
  const videoUrl = formData.get("videoUrl") as string;
  const category = formData.get("category") as string;
  const tagsRaw = formData.get("tags") as string;
  const thumbnail = formData.get("thumbnail") as File | null;

  if (!title || !contentType || !category) {
    throw new Error("Missing required fields");
  }

  let thumbnailUrl: string | null = null;

  if (thumbnail && thumbnail.size > 0) {
    const fileExt = thumbnail.name.split(".").pop();
    const filePath = `${user.id}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("knowledge-thumbnails")
      .upload(filePath, thumbnail);

    if (uploadError) throw uploadError;

    const { data: urlData } = supabase.storage
      .from("knowledge-thumbnails")
      .getPublicUrl(filePath);

    thumbnailUrl = urlData.publicUrl;
  }

  const tags = tagsRaw
    ? tagsRaw
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  const { data: article, error } = await supabase
    .from("knowledge_articles")
    .insert({
      author_id: user.id,
      title,
      slug: "",
      content_type: contentType,
      content: content || null,
      external_url: externalUrl || null,
      video_url: videoUrl || null,
      thumbnail_url: thumbnailUrl,
      category,
      tags,
      status: "draft",
    })
    .select("id")
    .single();

  if (error) throw error;

  return { id: article.id };
}

export async function updateArticle(articleId: string, formData: FormData) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const title = formData.get("title") as string;
  const contentType = formData.get("contentType") as string;
  const content = formData.get("content") as string;
  const externalUrl = formData.get("externalUrl") as string;
  const videoUrl = formData.get("videoUrl") as string;
  const category = formData.get("category") as string;
  const tagsRaw = formData.get("tags") as string;
  const thumbnail = formData.get("thumbnail") as File | null;

  const updates: Record<string, unknown> = {
    title,
    content_type: contentType,
    content: content || null,
    external_url: externalUrl || null,
    video_url: videoUrl || null,
    category,
    tags: tagsRaw
      ? tagsRaw
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [],
  };

  if (thumbnail && thumbnail.size > 0) {
    const fileExt = thumbnail.name.split(".").pop();
    const filePath = `${user.id}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("knowledge-thumbnails")
      .upload(filePath, thumbnail);

    if (!uploadError) {
      const { data: urlData } = supabase.storage
        .from("knowledge-thumbnails")
        .getPublicUrl(filePath);
      updates.thumbnail_url = urlData.publicUrl;
    }
  }

  const { error } = await supabase
    .from("knowledge_articles")
    .update(updates)
    .eq("id", articleId)
    .eq("author_id", user.id);

  if (error) throw error;
}

export async function deleteArticle(articleId: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("knowledge_articles")
    .delete()
    .eq("id", articleId);

  if (error) throw error;
}

export async function submitForReview(articleId: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("knowledge_articles")
    .update({ status: "pending" })
    .eq("id", articleId)
    .eq("author_id", user.id);

  if (error) throw error;

  // Notify all hr_admins
  const { data: admins } = await supabase
    .from("profiles")
    .select("id")
    .eq("role", "hr_admin");

  if (admins) {
    for (const admin of admins) {
      await createNotification({
        recipientId: admin.id,
        senderId: user.id,
        type: "knowledge_submitted",
        title: "มีบทความใหม่รออนุมัติ",
        message: "มีบทความในคลังความรู้รอการตรวจสอบ",
        relatedEntityType: "knowledge",
        relatedEntityId: articleId,
        actionUrl: "/admin/knowledge",
      });
    }
  }
}

export async function approveArticle(articleId: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: article } = await supabase
    .from("knowledge_articles")
    .select("author_id, title")
    .eq("id", articleId)
    .single();

  const { error } = await supabase
    .from("knowledge_articles")
    .update({
      status: "approved",
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      published_at: new Date().toISOString(),
    })
    .eq("id", articleId);

  if (error) throw error;

  if (article) {
    await createNotification({
      recipientId: article.author_id,
      senderId: user.id,
      type: "knowledge_approved",
      title: "บทความได้รับการอนุมัติ",
      message: `บทความ "${article.title}" ได้รับการอนุมัติและเผยแพร่แล้ว`,
      relatedEntityType: "knowledge",
      relatedEntityId: articleId,
      actionUrl: `/knowledge/${articleId}`,
    });
  }
}

export async function rejectArticle(articleId: string, comment: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: article } = await supabase
    .from("knowledge_articles")
    .select("author_id, title")
    .eq("id", articleId)
    .single();

  const { error } = await supabase
    .from("knowledge_articles")
    .update({
      status: "rejected",
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      review_comment: comment,
    })
    .eq("id", articleId);

  if (error) throw error;

  if (article) {
    await createNotification({
      recipientId: article.author_id,
      senderId: user.id,
      type: "knowledge_rejected",
      title: "บทความไม่ผ่านการอนุมัติ",
      message: comment,
      relatedEntityType: "knowledge",
      relatedEntityId: articleId,
      actionUrl: `/knowledge/${articleId}/edit`,
    });
  }
}

export async function incrementViewCount(articleId: string) {
  await supabase.rpc("increment_view_count", { article_id: articleId });
}
