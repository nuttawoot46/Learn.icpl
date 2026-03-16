import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { QuizPlayer } from "@/components/quiz/quiz-player";
import {
  FileQuestion,
  ArrowLeft,
  BadgeCheck,
  RefreshCw,
  Timer,
  Trophy,
  Ban,
  HelpCircle,
} from "lucide-react";

export default function QuizPage() {
  const { moduleId } = useParams();
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["quiz", moduleId, user!.id],
    queryFn: async () => {
      // Fetch module
      const { data: mod } = await supabase
        .from("modules")
        .select("id, title, track_id")
        .eq("id", moduleId!)
        .single();

      if (!mod) throw new Error("Module not found");

      // Fetch quiz
      const { data: quiz } = await supabase
        .from("quizzes")
        .select("*")
        .eq("module_id", moduleId!)
        .eq("is_active", true)
        .single();

      if (!quiz) return { mod, quiz: null, questions: null, attempts: null };

      // Fetch questions and attempts in parallel
      const [{ data: questions }, { data: attempts }] = await Promise.all([
        supabase
          .from("quiz_questions")
          .select("*, quiz_options(*)")
          .eq("quiz_id", quiz.id)
          .order("sequence"),
        supabase
          .from("quiz_attempts")
          .select("*")
          .eq("quiz_id", quiz.id)
          .eq("user_id", user!.id)
          .order("created_at", { ascending: false }),
      ]);

      return { mod, quiz, questions, attempts };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  if (!data?.mod) return <div className="text-center py-16"><p className="text-slate-500">ไม่พบบทเรียน</p></div>;

  const { mod, quiz, questions, attempts } = data;

  if (!quiz) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center page-enter">
        <FileQuestion className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <h1 className="text-xl font-bold mb-2">ไม่มีแบบทดสอบ</h1>
        <p className="text-slate-500 mb-6">บทเรียนนี้ยังไม่มีแบบทดสอบ</p>
        <Link
          to={`/modules/${moduleId}`}
          className="text-[#004F9F] font-bold hover:underline"
        >
          กลับไปบทเรียน
        </Link>
      </div>
    );
  }

  const lastAttempt = attempts?.[0];
  const attemptCount = attempts?.length || 0;
  const hasPassed = attempts?.some((a) => a.passed);
  const canRetry = !quiz.max_attempts || attemptCount < quiz.max_attempts;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 page-enter">
      {/* Back Link */}
      <Link
        to={`/modules/${moduleId}`}
        className="flex items-center gap-2 text-slate-600 hover:text-[#004F9F] transition-colors group mb-8"
      >
        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span className="text-sm font-semibold">กลับไปที่ {mod.title}</span>
      </Link>

      {/* Quiz Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-[#004F9F]/10 p-2 rounded-lg">
            <FileQuestion className="w-5 h-5 text-[#004F9F]" />
          </div>
          <div>
            <h1 className="text-xl font-bold">{quiz.title}</h1>
            {quiz.description && (
              <p className="text-sm text-slate-500 mt-1">{quiz.description}</p>
            )}
          </div>
        </div>

        <div className="flex gap-6 text-sm">
          <div className="flex items-center gap-1 text-slate-500">
            <HelpCircle className="w-5 h-5" />
            {questions?.length || 0} ข้อ
          </div>
          <div className="flex items-center gap-1 text-slate-500">
            <BadgeCheck className="w-5 h-5" />
            เกณฑ์ผ่าน {quiz.pass_score_percentage}%
          </div>
          {quiz.max_attempts && (
            <div className="flex items-center gap-1 text-slate-500">
              <RefreshCw className="w-5 h-5" />
              สอบได้ {quiz.max_attempts} ครั้ง (ใช้ไป {attemptCount})
            </div>
          )}
          {quiz.time_limit_minutes && (
            <div className="flex items-center gap-1 text-slate-500">
              <Timer className="w-5 h-5" />
              {quiz.time_limit_minutes} นาที
            </div>
          )}
        </div>

        {/* Previous Attempts */}
        {attempts && attempts.length > 0 && (
          <div className="mt-6 pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              ประวัติการสอบ
            </h3>
            <div className="space-y-2">
              {attempts.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center justify-between text-sm bg-slate-50 rounded-lg px-4 py-2"
                >
                  <span>ครั้งที่ {att.attempt_number}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-bold">
                      {Number(att.score_percentage).toFixed(0)}%
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        att.passed
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {att.passed ? "ผ่าน" : "ไม่ผ่าน"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Quiz Content */}
      {hasPassed ? (
        <div className="text-center py-12">
          <div className="w-20 h-20 rounded-full bg-emerald-100 mx-auto flex items-center justify-center mb-4">
            <Trophy className="w-8 h-8 text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-emerald-700 mb-2">คุณผ่านแบบทดสอบแล้ว!</h2>
          <p className="text-slate-500">
            คะแนนสูงสุด: {Math.max(...(attempts?.map((a) => Number(a.score_percentage)) || [0])).toFixed(0)}%
          </p>
          <Link
            to={`/modules/${moduleId}`}
            className="inline-block mt-6 bg-[#004F9F] text-white font-bold py-3 px-6 rounded-lg hover:bg-[#004F9F]/90 transition-all"
          >
            กลับไปบทเรียน
          </Link>
        </div>
      ) : !canRetry ? (
        <div className="text-center py-12">
          <div className="w-20 h-20 rounded-full bg-red-100 mx-auto flex items-center justify-center mb-4">
            <Ban className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-red-700 mb-2">ครบจำนวนครั้งที่สอบได้แล้ว</h2>
          <p className="text-slate-500">
            กรุณาติดต่อผู้สอนเพื่อขอสอบเพิ่มเติม
          </p>
        </div>
      ) : (
        <QuizPlayer
          quizId={quiz.id}
          moduleId={moduleId!}
          questions={questions || []}
          passScore={quiz.pass_score_percentage}
          attemptNumber={attemptCount + 1}
        />
      )}
    </div>
  );
}
