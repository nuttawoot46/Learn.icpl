import { approveOjtSubmission, rejectOjtSubmission } from "@/lib/actions/ojt";
import { useTransition } from "react";

export function OjtActions({ submissionId }: { submissionId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex gap-2">
      <button
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            await approveOjtSubmission(submissionId);
          })
        }
        className="text-emerald-600 text-xs font-bold px-3 py-1.5 rounded-lg border border-emerald-200 hover:bg-emerald-50 transition-colors disabled:opacity-50"
      >
        อนุมัติ
      </button>
      <button
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            await rejectOjtSubmission(submissionId);
          })
        }
        className="text-red-600 text-xs font-bold px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 transition-colors disabled:opacity-50"
      >
        ปฏิเสธ
      </button>
    </div>
  );
}
