import { supabase } from "@/lib/supabase";
import { createQuiz } from "./quiz";

export async function createModule(formData: FormData) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const videoUrl = formData.get("videoUrl") as string;
  const trackId = formData.get("trackId") as string;
  const status = formData.get("status") as "draft" | "published";
  const milestonesJson = formData.get("milestones") as string;
  const resourcesDataJson = formData.get("resourcesData") as string;
  const quizDataJson = formData.get("quizData") as string;

  const { data: module, error } = await supabase
    .from("modules")
    .insert({
      title,
      description,
      video_url: videoUrl || null,
      track_id: trackId,
      status: status || "draft",
      type: "video",
      instructor_id: user.id,
      sequence: 99, // Will be reordered by admin
    })
    .select()
    .single();

  if (error) throw error;

  // Create milestones if provided
  if (milestonesJson && module) {
    const milestones = JSON.parse(milestonesJson) as {
      title: string;
      dueDate: string;
    }[];
    if (milestones.length > 0) {
      const milestoneRecords = milestones.map((m, i) => ({
        module_id: module.id,
        title: m.title,
        due_date: m.dueDate,
        sequence: i,
        status: "pending" as const,
      }));
      await supabase.from("module_milestones").insert(milestoneRecords);
    }
  }

  // Create resources if provided
  if (resourcesDataJson && module) {
    const resourcesData = JSON.parse(resourcesDataJson) as {
      title: string;
      fileUrl: string;
      fileType: string;
    }[];
    if (resourcesData.length > 0) {
      const resourceRecords = resourcesData.map((r) => ({
        module_id: module.id,
        title: r.title,
        file_url: r.fileUrl,
        file_type: r.fileType,
      }));
      await supabase.from("resources").insert(resourceRecords);
    }
  }

  // Create quiz if provided
  if (quizDataJson && module) {
    const quizData = JSON.parse(quizDataJson) as {
      passScorePercentage: number;
      maxAttempts: number;
      questions: {
        questionText: string;
        questionType: "multiple_choice" | "true_false";
        explanation: string;
        points: number;
        options: { text: string; isCorrect: boolean }[];
      }[];
    };

    if (quizData.questions.length > 0) {
      await createQuiz({
        moduleId: module.id,
        title: `แบบทดสอบ: ${title}`,
        passScorePercentage: quizData.passScorePercentage,
        maxAttempts: quizData.maxAttempts,
        questions: quizData.questions.map((q, i) => ({
          questionText: q.questionText,
          questionType: q.questionType,
          explanation: q.explanation,
          points: q.points,
          sequence: i,
          options: q.options.map((opt, oi) => ({
            optionText: opt.text,
            isCorrect: opt.isCorrect,
            sequence: oi,
          })),
        })),
      });
    }
  }
}

export async function updateModule(moduleId: string, formData: FormData) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const videoUrl = formData.get("videoUrl") as string;
  const trackId = formData.get("trackId") as string;
  const status = formData.get("status") as "draft" | "published";

  const { error } = await supabase
    .from("modules")
    .update({
      title,
      description,
      video_url: videoUrl || null,
      track_id: trackId,
      status: status || "draft",
    })
    .eq("id", moduleId)
    .eq("instructor_id", user.id);

  if (error) throw error;
}

export async function toggleModuleStatus(moduleId: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: mod } = await supabase
    .from("modules")
    .select("status")
    .eq("id", moduleId)
    .eq("instructor_id", user.id)
    .single();

  if (!mod) throw new Error("Module not found");

  const newStatus = mod.status === "published" ? "draft" : "published";
  await supabase
    .from("modules")
    .update({ status: newStatus })
    .eq("id", moduleId);
}

export async function deleteModule(moduleId: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  await supabase
    .from("modules")
    .delete()
    .eq("id", moduleId)
    .eq("instructor_id", user.id);
}

export async function completeMilestone(milestoneId: string) {
  await supabase
    .from("module_milestones")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
    })
    .eq("id", milestoneId);
}
