import { useTransition } from "react";
import { deleteEvidence } from "@/lib/actions/evidence";
import { Paperclip, FileText } from "lucide-react";

interface Evidence {
  id: string;
  file_name: string;
  file_type: string;
  file_url: string;
  file_size_bytes: number;
  description: string | null;
  status: string;
  review_comment: string | null;
  created_at: string;
}

const statusConfig: Record<string, { label: string; bg: string; text: string }> = {
  pending: { label: "รอตรวจสอบ", bg: "bg-amber-100", text: "text-amber-700" },
  approved: { label: "อนุมัติ", bg: "bg-emerald-100", text: "text-emerald-700" },
  rejected: { label: "ไม่อนุมัติ", bg: "bg-red-100", text: "text-red-700" },
};

export function EvidenceGallery({
  evidence,
  canDelete = false,
}: {
  evidence: Evidence[];
  canDelete?: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  if (evidence.length === 0) return null;

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
        <Paperclip className="w-4 h-4" />
        หลักฐานที่ส่ง ({evidence.length})
      </h4>

      <div className="grid grid-cols-1 gap-3">
        {evidence.map((ev) => {
          const status = statusConfig[ev.status] || statusConfig.pending;
          const isImage = ev.file_type.startsWith("image/");

          return (
            <div
              key={ev.id}
              className="bg-slate-50 rounded-lg border border-slate-200 p-3 flex items-start gap-3"
            >
              {/* Thumbnail */}
              {isImage ? (
                <a href={ev.file_url} target="_blank" rel="noopener noreferrer">
                  <img
                    src={ev.file_url}
                    alt={ev.file_name}
                    className="w-16 h-16 rounded-lg object-cover border border-slate-200 hover:ring-2 hover:ring-[#004F9F]/30 transition-all"
                  />
                </a>
              ) : (
                <a
                  href={ev.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-16 h-16 rounded-lg bg-red-50 flex items-center justify-center border border-red-100 hover:ring-2 hover:ring-red-200 transition-all"
                >
                  <FileText className="w-5 h-5 text-red-500" />
                </a>
              )}

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium truncate">{ev.file_name}</p>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${status.bg} ${status.text}`}>
                    {status.label}
                  </span>
                </div>
                {ev.description && (
                  <p className="text-xs text-slate-500 mt-1">{ev.description}</p>
                )}
                {ev.review_comment && (
                  <p className="text-xs mt-1 italic">
                    <span className="font-semibold">ความคิดเห็น:</span> {ev.review_comment}
                  </p>
                )}
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-[10px] text-slate-400">
                    {new Date(ev.created_at).toLocaleDateString("th-TH")}
                  </span>
                  {canDelete && ev.status === "pending" && (
                    <button
                      onClick={() =>
                        startTransition(async () => {
                          await deleteEvidence(ev.id);
                        })
                      }
                      disabled={isPending}
                      className="text-[10px] text-red-500 hover:underline disabled:opacity-50"
                    >
                      ลบ
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
