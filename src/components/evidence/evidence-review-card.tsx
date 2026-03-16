import { useState, useTransition } from "react";
import { approveEvidence, rejectEvidence } from "@/lib/actions/evidence";
import { FileText, Check, X } from "lucide-react";

interface EvidenceItem {
  id: string;
  file_name: string;
  file_type: string;
  file_url: string;
  description: string | null;
  status: string;
  created_at: string;
  user_id: string;
  profiles?: {
    first_name: string;
    last_name: string;
    avatar_url: string | null;
  };
}

export function EvidenceReviewCard({ evidence }: { evidence: EvidenceItem }) {
  const [isPending, startTransition] = useTransition();
  const [rejectComment, setRejectComment] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);
  const isImage = evidence.file_type.startsWith("image/");

  function handleApprove() {
    startTransition(async () => {
      await approveEvidence(evidence.id);
    });
  }

  function handleReject() {
    if (!rejectComment.trim()) return;
    startTransition(async () => {
      await rejectEvidence(evidence.id, rejectComment);
      setShowRejectForm(false);
      setRejectComment("");
    });
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <div className="flex items-start gap-3">
        {/* File preview */}
        {isImage ? (
          <a href={evidence.file_url} target="_blank" rel="noopener noreferrer">
            <img
              src={evidence.file_url}
              alt={evidence.file_name}
              className="w-20 h-20 rounded-lg object-cover border border-slate-200"
            />
          </a>
        ) : (
          <a
            href={evidence.file_url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-20 h-20 rounded-lg bg-red-50 flex items-center justify-center border border-red-100"
          >
            <FileText className="w-6 h-6 text-red-500" />
          </a>
        )}

        <div className="flex-1 min-w-0">
          {evidence.profiles && (
            <p className="text-xs text-slate-500 mb-1">
              จาก {evidence.profiles.first_name} {evidence.profiles.last_name}
            </p>
          )}
          <p className="text-sm font-semibold truncate">{evidence.file_name}</p>
          {evidence.description && (
            <p className="text-xs text-slate-500 mt-1">{evidence.description}</p>
          )}
          <p className="text-[10px] text-slate-400 mt-1">
            {new Date(evidence.created_at).toLocaleDateString("th-TH", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
      </div>

      {/* Actions */}
      {evidence.status === "pending" && !showRejectForm && (
        <div className="flex gap-2 mt-4">
          <button
            onClick={handleApprove}
            disabled={isPending}
            className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2 px-3 rounded-lg text-sm flex items-center justify-center gap-1 transition-colors disabled:opacity-60"
          >
            <Check className="w-4 h-4" />
            อนุมัติ
          </button>
          <button
            onClick={() => setShowRejectForm(true)}
            disabled={isPending}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-3 rounded-lg text-sm flex items-center justify-center gap-1 transition-colors disabled:opacity-60"
          >
            <X className="w-4 h-4" />
            ไม่อนุมัติ
          </button>
        </div>
      )}

      {/* Reject form */}
      {showRejectForm && (
        <div className="mt-4 space-y-3">
          <textarea
            value={rejectComment}
            onChange={(e) => setRejectComment(e.target.value)}
            placeholder="เหตุผลที่ไม่อนุมัติ *"
            className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-red-500 focus:ring-red-500 p-3 text-sm resize-none"
            rows={2}
          />
          <div className="flex gap-2">
            <button
              onClick={handleReject}
              disabled={isPending || !rejectComment.trim()}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-3 rounded-lg text-sm disabled:opacity-60"
            >
              {isPending ? "กำลังส่ง..." : "ยืนยันไม่อนุมัติ"}
            </button>
            <button
              onClick={() => {
                setShowRejectForm(false);
                setRejectComment("");
              }}
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              ยกเลิก
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
