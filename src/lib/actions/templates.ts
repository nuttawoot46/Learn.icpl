import { supabase } from "@/lib/supabase";
import { createNotification } from "./notifications";

export async function createTemplate(data: {
  title: string;
  description?: string;
  jobTitle: string;
  department?: string;
}) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: template, error } = await supabase
    .from("onboarding_templates")
    .insert({
      title: data.title,
      description: data.description || null,
      job_title: data.jobTitle,
      department: data.department || null,
      created_by: user.id,
    })
    .select()
    .single();

  if (error) throw error;

  return template;
}

export async function updateTemplate(
  templateId: string,
  data: {
    title: string;
    description?: string;
    jobTitle: string;
    department?: string;
    isActive?: boolean;
  }
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("onboarding_templates")
    .update({
      title: data.title,
      description: data.description || null,
      job_title: data.jobTitle,
      department: data.department || null,
      is_active: data.isActive ?? true,
    })
    .eq("id", templateId);

  if (error) throw error;
}

export async function deleteTemplate(templateId: string) {
  const { error } = await supabase
    .from("onboarding_templates")
    .delete()
    .eq("id", templateId);

  if (error) throw error;
}

export async function addTemplateItem(data: {
  templateId: string;
  contentType: "track" | "module";
  contentId: string;
  isRequired: boolean;
  dueDaysOffset: number;
  sequence: number;
}) {
  const { error } = await supabase.from("onboarding_template_items").insert({
    template_id: data.templateId,
    content_type: data.contentType,
    content_id: data.contentId,
    is_required: data.isRequired,
    due_days_offset: data.dueDaysOffset,
    sequence: data.sequence,
  });

  if (error) throw error;
}

export async function removeTemplateItem(itemId: string, templateId: string) {
  const { error } = await supabase
    .from("onboarding_template_items")
    .delete()
    .eq("id", itemId);

  if (error) throw error;
}

export async function updateTemplateItem(
  itemId: string,
  templateId: string,
  data: {
    isRequired?: boolean;
    dueDaysOffset?: number;
    sequence?: number;
  }
) {
  const updateData: Record<string, unknown> = {};
  if (data.isRequired !== undefined) updateData.is_required = data.isRequired;
  if (data.dueDaysOffset !== undefined) updateData.due_days_offset = data.dueDaysOffset;
  if (data.sequence !== undefined) updateData.sequence = data.sequence;

  const { error } = await supabase
    .from("onboarding_template_items")
    .update(updateData)
    .eq("id", itemId);

  if (error) throw error;
}

export async function applyTemplate(data: {
  templateId: string;
  employeeIds: string[];
  startDate: string;
}) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Get template items
  const { data: items } = await supabase
    .from("onboarding_template_items")
    .select("*")
    .eq("template_id", data.templateId)
    .order("sequence");

  if (!items || items.length === 0) throw new Error("Template has no items");

  const { data: template } = await supabase
    .from("onboarding_templates")
    .select("title")
    .eq("id", data.templateId)
    .single();

  const startDate = new Date(data.startDate);

  // For each employee
  for (const employeeId of data.employeeIds) {
    // Create assignments
    const assignments = items.map((item) => {
      const dueDate = new Date(startDate);
      dueDate.setDate(dueDate.getDate() + (item.due_days_offset || 30));

      return {
        manager_id: user.id,
        employee_id: employeeId,
        content_type: item.content_type,
        content_id: item.content_id,
        due_date: dueDate.toISOString().split("T")[0],
        status: item.is_required ? ("assigned" as const) : ("not_required" as const),
      };
    });

    const { error } = await supabase.from("assignments").insert(assignments);
    if (error) throw error;

    // Initialize progress for track assignments
    for (const item of items.filter((i) => i.content_type === "track")) {
      const { data: modules } = await supabase
        .from("modules")
        .select("id")
        .eq("track_id", item.content_id)
        .eq("status", "published");

      if (modules && modules.length > 0) {
        const progressRecords = modules.map((m) => ({
          user_id: employeeId,
          module_id: m.id,
          track_id: item.content_id,
          status: "not_started" as const,
          completion_percentage: 0,
        }));

        await supabase.from("user_progress").upsert(progressRecords, {
          onConflict: "user_id,module_id",
          ignoreDuplicates: true,
        });
      }
    }

    // Send notification
    await createNotification({
      recipientId: employeeId,
      senderId: user.id,
      type: "onboarding_assigned",
      title: `คุณได้รับแผนการเรียนรู้: ${template?.title || "Onboarding"}`,
      message: `มี ${items.filter((i) => i.is_required).length} รายการที่ต้องเรียน`,
      actionUrl: "/journey",
    });
  }
}

export async function saveTemplateWithItems(formData: FormData) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const jobTitle = formData.get("jobTitle") as string;
  const department = formData.get("department") as string;
  const itemsJson = formData.get("items") as string;

  if (!title || !jobTitle) throw new Error("Missing required fields");

  const { data: template, error } = await supabase
    .from("onboarding_templates")
    .insert({
      title,
      description: description || null,
      job_title: jobTitle,
      department: department || null,
      created_by: user.id,
    })
    .select()
    .single();

  if (error) throw error;

  // Insert template items
  if (itemsJson) {
    const items = JSON.parse(itemsJson) as Array<{
      contentType: string;
      contentId: string;
      isRequired: boolean;
      dueDaysOffset: number;
      sequence: number;
    }>;

    if (items.length > 0) {
      const records = items.map((item) => ({
        template_id: template.id,
        content_type: item.contentType,
        content_id: item.contentId,
        is_required: item.isRequired,
        due_days_offset: item.dueDaysOffset,
        sequence: item.sequence,
      }));

      await supabase.from("onboarding_template_items").insert(records);
    }
  }
}
