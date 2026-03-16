import { completeMeeting, cancelMeeting, confirmOjtBooking, completeOjtBooking } from "@/lib/actions/meetings";
import { useState, useTransition } from "react";

export function MeetingActions({ meetingId }: { meetingId: string }) {
  const [isPending, startTransition] = useTransition();
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState("");

  if (showNotes) {
    return (
      <div className="space-y-2 mt-2">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="บันทึกการประชุม..."
          rows={2}
          className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-2 text-sm"
        />
        <div className="flex gap-2">
          <button
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                await completeMeeting(meetingId, notes);
              })
            }
            className="text-emerald-600 text-xs font-bold px-3 py-1.5 rounded-lg border border-emerald-200 hover:bg-emerald-50 transition-colors disabled:opacity-50"
          >
            {isPending ? "กำลังบันทึก..." : "บันทึกและเสร็จสิ้น"}
          </button>
          <button
            onClick={() => setShowNotes(false)}
            className="text-slate-500 text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            ยกเลิก
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <button
        disabled={isPending}
        onClick={() => setShowNotes(true)}
        className="text-emerald-600 text-xs font-bold px-3 py-1.5 rounded-lg border border-emerald-200 hover:bg-emerald-50 transition-colors disabled:opacity-50"
      >
        เสร็จสิ้น
      </button>
      <button
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            await cancelMeeting(meetingId);
          })
        }
        className="text-red-600 text-xs font-bold px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 transition-colors disabled:opacity-50"
      >
        ยกเลิก
      </button>
    </div>
  );
}

export function OjtBookingActions({ bookingId, status }: { bookingId: string; status: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex gap-2">
      {status === "pending" && (
        <button
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              await confirmOjtBooking(bookingId);
            })
          }
          className="text-blue-600 text-xs font-bold px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-50 transition-colors disabled:opacity-50"
        >
          ยืนยัน
        </button>
      )}
      {status === "confirmed" && (
        <button
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              await completeOjtBooking(bookingId);
            })
          }
          className="text-emerald-600 text-xs font-bold px-3 py-1.5 rounded-lg border border-emerald-200 hover:bg-emerald-50 transition-colors disabled:opacity-50"
        >
          เสร็จสิ้น
        </button>
      )}
    </div>
  );
}
