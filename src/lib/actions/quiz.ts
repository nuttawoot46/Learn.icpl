import { supabase } from "@/lib/supabase";
import { createNotification } from "./notifications";

interface QuestionInput {
  questionText: string;
  questionType: "multiple_choice" | "true_false";
  explanation?: string;
  points: number;
  sequence: number;
  options: { optionText: string; isCorrect: boolean; sequence: number }[];
}

export async function createQuiz(data: {
  moduleId: string;
  title: string;
  description?: string;
  passScorePercentage: number;
  maxAttempts?: number;
  timeLimitMinutes?: number;
  questions: QuestionInput[];
}) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Create quiz
  const { data: quiz, error: quizError } = await supabase
    .from("quizzes")
    .insert({
      module_id: data.moduleId,
      title: data.title,
      description: data.description || null,
      pass_score_percentage: data.passScorePercentage,
      max_attempts: data.maxAttempts || null,
      time_limit_minutes: data.timeLimitMinutes || null,
      is_active: true,
      created_by: user.id,
    })
    .select()
    .single();

  if (quizError) throw quizError;

  // Create questions and options
  for (const q of data.questions) {
    const { data: question, error: qError } = await supabase
      .from("quiz_questions")
      .insert({
        quiz_id: quiz.id,
        question_type: q.questionType,
        question_text: q.questionText,
        explanation: q.explanation || null,
        points: q.points,
        sequence: q.sequence,
      })
      .select()
      .single();

    if (qError) throw qError;

    const optionRecords = q.options.map((opt) => ({
      question_id: question.id,
      option_text: opt.optionText,
      is_correct: opt.isCorrect,
      sequence: opt.sequence,
    }));

    const { error: optError } = await supabase.from("quiz_options").insert(optionRecords);
    if (optError) throw optError;
  }
}

export async function submitQuizAttempt(data: {
  quizId: string;
  moduleId: string;
  answers: { questionId: string; selectedOptionId: string }[];
}) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Get quiz info
  const { data: quiz } = await supabase
    .from("quizzes")
    .select("*, modules(title, track_id)")
    .eq("id", data.quizId)
    .single();

  if (!quiz) throw new Error("Quiz not found");

  // Check attempt limit
  const { count: attemptCount } = await supabase
    .from("quiz_attempts")
    .select("*", { count: "exact", head: true })
    .eq("quiz_id", data.quizId)
    .eq("user_id", user.id);

  if (quiz.max_attempts && (attemptCount || 0) >= quiz.max_attempts) {
    throw new Error("ครบจำนวนครั้งที่สอบได้แล้ว");
  }

  // Get all questions with correct options
  const { data: questions } = await supabase
    .from("quiz_questions")
    .select("id, points, quiz_options(id, is_correct)")
    .eq("quiz_id", data.quizId);

  if (!questions) throw new Error("No questions found");

  // Calculate score
  let scoreEarned = 0;
  let scoreTotal = 0;
  const responses: {
    question_id: string;
    selected_option_id: string;
    is_correct: boolean;
  }[] = [];

  for (const q of questions) {
    scoreTotal += q.points;
    const answer = data.answers.find((a) => a.questionId === q.id);
    const correctOption = q.quiz_options?.find((o: { id: string; is_correct: boolean }) => o.is_correct);
    const isCorrect = answer?.selectedOptionId === correctOption?.id;

    if (isCorrect) scoreEarned += q.points;

    if (answer) {
      responses.push({
        question_id: q.id,
        selected_option_id: answer.selectedOptionId,
        is_correct: isCorrect,
      });
    }
  }

  const scorePercentage = scoreTotal > 0 ? (scoreEarned / scoreTotal) * 100 : 0;
  const passed = scorePercentage >= quiz.pass_score_percentage;

  // Find related assignment
  const { data: assignment } = await supabase
    .from("assignments")
    .select("id, manager_id")
    .eq("employee_id", user.id)
    .eq("content_id", data.moduleId)
    .order("assigned_at", { ascending: false })
    .limit(1)
    .single();

  // Create attempt
  const { data: attempt, error: attemptError } = await supabase
    .from("quiz_attempts")
    .insert({
      quiz_id: data.quizId,
      user_id: user.id,
      assignment_id: assignment?.id || null,
      score_earned: scoreEarned,
      score_total: scoreTotal,
      score_percentage: scorePercentage,
      passed,
      completed_at: new Date().toISOString(),
      attempt_number: (attemptCount || 0) + 1,
    })
    .select()
    .single();

  if (attemptError) throw attemptError;

  // Insert responses
  const responseRecords = responses.map((r) => ({
    attempt_id: attempt.id,
    ...r,
  }));

  await supabase.from("quiz_responses").insert(responseRecords);

  // If passed, mark module as complete
  if (passed) {
    const mod = quiz.modules as { title: string; track_id: string } | null;
    if (mod) {
      await supabase.from("user_progress").upsert(
        {
          user_id: user.id,
          module_id: data.moduleId,
          track_id: mod.track_id,
          status: "completed",
          completion_percentage: 100,
          completed_at: new Date().toISOString(),
        },
        { onConflict: "user_id,module_id" }
      );
    }

    // Notify manager
    if (assignment?.manager_id) {
      await createNotification({
        recipientId: assignment.manager_id,
        senderId: user.id,
        type: "quiz_completed",
        title: `ผ่านแบบทดสอบ: ${mod?.title || ""}`,
        message: `คะแนน ${scorePercentage.toFixed(0)}% (เกณฑ์ผ่าน ${quiz.pass_score_percentage}%)`,
        relatedEntityType: "quiz_attempt",
        relatedEntityId: attempt.id,
        actionUrl: "/manager",
      });
    }
  }

  // Log activity
  await supabase.from("activity_log").insert({
    user_id: user.id,
    event_type: passed ? "quiz_passed" : "quiz_failed",
    related_entity_type: "quiz_attempt",
    related_entity_id: attempt.id,
    description: `${passed ? "ผ่าน" : "ไม่ผ่าน"}แบบทดสอบ คะแนน ${scorePercentage.toFixed(0)}%`,
  });

  return {
    attemptId: attempt.id,
    scoreEarned,
    scoreTotal,
    scorePercentage,
    passed,
    passScorePercentage: quiz.pass_score_percentage,
  };
}
