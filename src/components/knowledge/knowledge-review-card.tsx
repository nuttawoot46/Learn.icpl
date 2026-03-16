import { useState, useTransition } from "react";
import { approveArticle, rejectArticle } from "@/lib/actions/knowledge";
import {
  FileText,
  Link2,
  Video,
  CheckCircle,
  XCircle,
  Loader2,
  ExternalLink,
  Calendar,
} from "lucide-react";

interface ReviewArticle {
  id: string;
  title: string;
  content_type: string;
  content: string | null;
  external_url: string | null;
  video_url: string | null;
  thumbnail_url: string | null;
  category: string;
  created_at: string;
  profiles: {
    first_name: string;
    last_name: string;
    avatar_url: string | null;
  } | null;
}

const TYPE_ICON: Record<string, React.ReactNode> = {
  article: <FileText className="w-4 h-4" />,
  link: <Link2 className="w-4 h-4" />,
  video: <Video className="w-4 h-4" />,
};

export function KnowledgeReviewCard({ article }: { article: ReviewArticle }) {
  const [isPending, startTransition] = useTransition();
  const [rejectMode, setRejectMode] = useState(false);
  const [comment, setComment] = useState("");
  const [done, setDone] = useState<"approved" | "rejected" | null>(null);
  const author = article.profiles;

  const handleApprove = () => {
    startTransition(async () => {
      await approveArticle(article.id);
      setDone("approved");
    });
  };

  const handleReject = () => {
    if (!comment.trim()) return;
    startTransition(async () => {
      await rejectArticle(article.id, comment);
      setDone("rejected");
    });
  };

  if (done) {
    return (
      <div
        className={`rounded-xl p-4 border flex items-center gap-3 ${
          done === "approved"
            ? "bg-emerald-50 border-emerald-200"
            : "bg-red-50 border-red-200"
        }`}
      >
        {done === "approved" ? (
          <CheckCircle className="w-5 h-5 text-emerald-500" />
        ) : (
          <XCircle className="w-5 h-5 text-red-500" />
        )}
        <span className="text-sm font-semibold text-slate-700">
          {article.title} -{" "}
          {done === "approved" ? "อนุมัติแล้ว" : "ไม่อนุมัติ"}
        </span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
      <div className="flex items-start gap-4">
        {/* Thumbnail */}
        {article.thumbnail_url ? (
          <img
            src={article.thumbnail_url}
            alt=""
            className="w-24 h-16 object-cover rounded-lg flex-shrink-0"
          />
        ) : (
          <div className="w-24 h-16 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0">
            {TYPE_ICON[article.content_type] || TYPE_ICON.article}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-bold text-slate-900 line-clamp-1">
                {article.title}
              </h4>
              <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
                  {TYPE_ICON[article.content_type]}
                  {article.content_type === "article"
                    ? "บทความ"
                    : article.content_type === "link"
                      ? "ลิงก์"
                      : "วิดีโอ"}
                </span>
                <span>{article.category}</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(article.created_at).toLocaleDateString("th", {
                    day: "numeric",
                    month: "short",
                  })}
                </span>
              </div>
            </div>
          </div>

          {/* Author */}
          {author && (
            <div className="flex items-center gap-2 mt-2">
              <div className="size-6 rounded-full bg-[#004F9F]/10 flex items-center justify-center">
                {author.avatar_url ? (
                  <img
                    src={author.avatar_url}
                    alt=""
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <span className="text-[#004F9F] font-bold text-[8px]">
                    {author.first_name?.[0]}
                    {author.last_name?.[0]}
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-500">
                โดย{" "}
                <strong>
                  {author.first_name} {author.last_name}
                </strong>
              </span>
            </div>
          )}

          {/* Preview snippet */}
          {article.content && (
            <p className="text-xs text-slate-500 mt-2 line-clamp-2">
              {article.content}
            </p>
          )}

          {article.external_url && (
            <a
              href={article.external_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-[#004F9F] hover:underline mt-2"
            >
              <ExternalLink className="w-3 h-3" />
              {article.external_url}
            </a>
          )}

          {/* Actions */}
          {rejectMode ? (
            <div className="mt-3 space-y-2">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="เหตุผลที่ไม่อนุมัติ..."
                rows={2}
                className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-red-400 focus:ring-red-400 p-2 text-sm"
              />
              <div className="flex items-center gap-2">
                <button
                  onClick={handleReject}
                  disabled={isPending || !comment.trim()}
                  className="px-4 py-1.5 bg-red-500 hover:bg-red-600 text-white font-bold rounded-lg text-xs transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5" />
                  )}
                  ยืนยันไม่อนุมัติ
                </button>
                <button
                  onClick={() => setRejectMode(false)}
                  className="px-4 py-1.5 text-slate-500 hover:text-slate-700 text-xs font-semibold"
                >
                  ยกเลิก
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 mt-3">
              <button
                onClick={handleApprove}
                disabled={isPending}
                className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg text-xs transition-all flex items-center gap-1.5 disabled:opacity-50"
              >
                {isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle className="w-3.5 h-3.5" />
                )}
                อนุมัติ
              </button>
              <button
                onClick={() => setRejectMode(true)}
                className="px-4 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-lg text-xs transition-all flex items-center gap-1.5"
              >
                <XCircle className="w-3.5 h-3.5" />
                ไม่อนุมัติ
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
