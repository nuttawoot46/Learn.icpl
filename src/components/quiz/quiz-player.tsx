import { useState, useTransition } from "react";
import { submitQuizAttempt } from "@/lib/actions/quiz";
import { Trophy, Frown, ChevronLeft, ChevronRight, Send } from "lucide-react";

interface Option {
  id: string;
  option_text: string;
  sequence: number;
}

interface Question {
  id: string;
  question_text: string;
  question_type: string;
  points: number;
  sequence: number;
  explanation: string | null;
  quiz_options: Option[];
}

interface QuizResult {
  attemptId: string;
  scoreEarned: number;
  scoreTotal: number;
  scorePercentage: number;
  passed: boolean;
  passScorePercentage: number;
}

export function QuizPlayer({
  quizId,
  moduleId,
  questions,
  passScore,
  attemptNumber,
}: {
  quizId: string;
  moduleId: string;
  questions: Question[];
  passScore: number;
  attemptNumber: number;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [showExplanation, setShowExplanation] = useState<Record<string, boolean>>({});
  const [isPending, startTransition] = useTransition();

  const sortedQuestions = [...questions].sort((a, b) => a.sequence - b.sequence);
  const currentQuestion = sortedQuestions[currentIndex];
  const totalQuestions = sortedQuestions.length;
  const answeredCount = Object.keys(answers).length;

  function selectAnswer(questionId: string, optionId: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  }

  function handleSubmit() {
    const answerArray = Object.entries(answers).map(([questionId, selectedOptionId]) => ({
      questionId,
      selectedOptionId,
    }));

    startTransition(async () => {
      const res = await submitQuizAttempt({
        quizId,
        moduleId,
        answers: answerArray,
      });
      setResult(res);
    });
  }

  // Result Screen
  if (result) {
    return (
      <div className="max-w-xl mx-auto text-center space-y-6 page-enter">
        <div
          className={`w-24 h-24 rounded-full mx-auto flex items-center justify-center ${
            result.passed ? "bg-emerald-100" : "bg-red-100"
          }`}
        >
          {result.passed ? (
            <Trophy className={`w-12 h-12 text-emerald-600`} />
          ) : (
            <Frown className={`w-12 h-12 text-red-600`} />
          )}
        </div>

        <div>
          <h2 className="text-2xl font-bold">
            {result.passed ? "ยินดีด้วย! คุณผ่านแบบทดสอบ" : "ไม่ผ่านแบบทดสอบ"}
          </h2>
          <p className="text-slate-500 mt-1">
            {result.passed
              ? "คุณสามารถดำเนินการต่อไปได้"
              : "ลองอีกครั้ง คุณทำได้!"}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 inline-block">
          <div className="text-4xl font-bold mb-1">
            <span className={result.passed ? "text-emerald-600" : "text-red-600"}>
              {result.scorePercentage.toFixed(0)}%
            </span>
          </div>
          <p className="text-sm text-slate-500">
            {result.scoreEarned}/{result.scoreTotal} คะแนน
          </p>
          <p className="text-xs text-slate-400 mt-1">เกณฑ์ผ่าน {result.passScorePercentage}%</p>
        </div>

        <div className="flex gap-3 justify-center">
          {!result.passed && (
            <button
              onClick={() => {
                setResult(null);
                setAnswers({});
                setCurrentIndex(0);
                setShowExplanation({});
              }}
              className="bg-[#004F9F] hover:bg-[#004F9F]/90 text-white font-bold py-3 px-6 rounded-lg transition-all"
            >
              ทำแบบทดสอบอีกครั้ง
            </button>
          )}
          <a
            href={`/modules/${moduleId}`}
            className="border border-slate-200 text-slate-700 font-bold py-3 px-6 rounded-lg hover:bg-slate-50 transition-colors"
          >
            กลับไปบทเรียน
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 page-enter">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">
            ครั้งที่ {attemptNumber} | เกณฑ์ผ่าน {passScore}%
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="font-bold text-[#004F9F]">{answeredCount}</span>
          <span className="text-slate-400">/ {totalQuestions} ข้อ</span>
        </div>
      </div>

      {/* Progress */}
      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-[#004F9F] rounded-full transition-all"
          style={{ width: `${((currentIndex + 1) / totalQuestions) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <span className="bg-[#004F9F] text-white text-xs font-bold rounded-full w-7 h-7 flex items-center justify-center">
            {currentIndex + 1}
          </span>
          <span className="text-xs text-slate-400">
            {currentQuestion.points} คะแนน
          </span>
        </div>

        <h3 className="text-lg font-bold mb-6">{currentQuestion.question_text}</h3>

        <div className="space-y-3">
          {[...currentQuestion.quiz_options]
            .sort((a, b) => a.sequence - b.sequence)
            .map((opt) => {
              const isSelected = answers[currentQuestion.id] === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => selectAnswer(currentQuestion.id, opt.id)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-3 ${
                    isSelected
                      ? "border-[#004F9F] bg-[#004F9F]/5"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      isSelected ? "border-[#004F9F] bg-[#004F9F]" : "border-slate-300"
                    }`}
                  >
                    {isSelected && (
                      <div className="w-2 h-2 rounded-full bg-white" />
                    )}
                  </div>
                  <span className={`text-sm ${isSelected ? "font-semibold" : ""}`}>
                    {opt.option_text}
                  </span>
                </button>
              );
            })}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
          disabled={currentIndex === 0}
          className="flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-[#004F9F] disabled:opacity-30 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
          ข้อก่อนหน้า
        </button>

        {/* Question dots */}
        <div className="flex gap-1.5">
          {sortedQuestions.map((q, i) => (
            <button
              key={q.id}
              onClick={() => setCurrentIndex(i)}
              className={`w-3 h-3 rounded-full transition-all ${
                i === currentIndex
                  ? "bg-[#004F9F] scale-125"
                  : answers[q.id]
                  ? "bg-[#004F9F]/40"
                  : "bg-slate-200"
              }`}
            />
          ))}
        </div>

        {currentIndex < totalQuestions - 1 ? (
          <button
            onClick={() => setCurrentIndex((prev) => prev + 1)}
            className="flex items-center gap-1 text-sm font-semibold text-[#004F9F] hover:underline transition-colors"
          >
            ข้อถัดไป
            <ChevronRight className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={isPending || answeredCount < totalQuestions}
            className="bg-[#004F9F] hover:bg-[#004F9F]/90 text-white font-bold py-2 px-5 rounded-lg text-sm flex items-center gap-2 transition-all disabled:opacity-60"
          >
            {isPending ? (
              <>
                <div className="loader !w-4 !h-4 !border-2" />
                กำลังส่ง...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                ส่งคำตอบ
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
