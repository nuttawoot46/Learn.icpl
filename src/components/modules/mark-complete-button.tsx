import { markModuleComplete } from "@/lib/actions/progress";
import { useTransition } from "react";
import { Link } from "react-router";
import { BadgeCheck, CheckCircle, FileQuestion, Lock } from "lucide-react";

export function MarkCompleteButton({
  moduleId,
  trackId,
  isCompleted,
  hasQuiz,
  quizPassed,
}: {
  moduleId: string;
  trackId: string;
  isCompleted: boolean;
  hasQuiz?: boolean;
  quizPassed?: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  // Already completed
  if (isCompleted) {
    return (
      <button
        disabled
        className="w-full bg-emerald-500 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 cursor-not-allowed"
      >
        <BadgeCheck className="w-5 h-5" />
        เสร็จสิ้นแล้ว
      </button>
    );
  }

  // Has quiz but hasn't passed yet → block completion
  if (hasQuiz && !quizPassed) {
    return (
      <div className="space-y-3">
        <button
          disabled
          className="w-full bg-slate-200 text-slate-400 font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 cursor-not-allowed"
        >
          <Lock className="w-5 h-5" />
          ต้องผ่านแบบทดสอบก่อน
        </button>
        <Link
          to={`/modules/${moduleId}/quiz`}
          className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-lg text-sm transition-colors"
        >
          <FileQuestion className="w-5 h-5" />
          เริ่มทำแบบทดสอบ
        </Link>
      </div>
    );
  }

  // Can mark complete (no quiz, or quiz already passed)
  return (
    <button
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          await markModuleComplete(moduleId, trackId);
        })
      }
      className="w-full bg-[#004F9F] hover:bg-[#004F9F]/90 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all transform active:scale-[0.98] shadow-lg shadow-[#004F9F]/20 disabled:opacity-60"
    >
      {isPending ? (
        <>
          <div className="loader !w-5 !h-5 !border-2" />
          กำลังบันทึก...
        </>
      ) : (
        <>
          <CheckCircle className="w-5 h-5" />
          ทำเครื่องหมายว่าเสร็จสิ้น
        </>
      )}
    </button>
  );
}
