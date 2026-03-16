import { completeMilestone } from "@/lib/actions/modules";
import { useTransition } from "react";
import { Check } from "lucide-react";

export function MilestoneActions({ milestoneId }: { milestoneId: string }) {
  const [isPending, startTransition] = useTransition();

  const handleComplete = () => {
    startTransition(async () => {
      await completeMilestone(milestoneId);
    });
  };

  return (
    <button
      type="button"
      onClick={handleComplete}
      disabled={isPending}
      className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50"
    >
      {isPending ? (
        <>
          <div className="loader !w-3 !h-3 !border-2" />
          กำลังบันทึก...
        </>
      ) : (
        <>
          <Check className="w-3.5 h-3.5" />
          เสร็จสิ้น
        </>
      )}
    </button>
  );
}
