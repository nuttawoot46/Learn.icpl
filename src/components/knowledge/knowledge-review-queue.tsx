import { KnowledgeReviewCard } from "./knowledge-review-card";
import { Clock, CheckCircle, FileText } from "lucide-react";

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
  reviewed_at: string | null;
  status: string;
  profiles: {
    first_name: string;
    last_name: string;
    avatar_url: string | null;
  } | null;
}

export function KnowledgeReviewQueue({
  pendingArticles,
  recentReviewed,
}: {
  pendingArticles: ReviewArticle[];
  recentReviewed: ReviewArticle[];
}) {
  return (
    <div className="space-y-8">
      {/* Pending */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-amber-500" />
          <h2 className="text-lg font-bold text-slate-900">
            รออนุมัติ
          </h2>
          <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-xs font-bold">
            {pendingArticles.length}
          </span>
        </div>
        {pendingArticles.length > 0 ? (
          <div className="space-y-3">
            {pendingArticles.map((article) => (
              <KnowledgeReviewCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm text-center">
            <CheckCircle className="w-10 h-10 text-emerald-300 mx-auto mb-2" />
            <p className="text-sm text-slate-400">ไม่มีบทความรออนุมัติ</p>
          </div>
        )}
      </section>

      {/* Recently Reviewed */}
      {recentReviewed.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-5 h-5 text-slate-400" />
            <h2 className="text-lg font-bold text-slate-900">
              ตรวจสอบล่าสุด
            </h2>
          </div>
          <div className="space-y-2">
            {recentReviewed.map((article) => (
              <div
                key={article.id}
                className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center gap-3 opacity-75"
              >
                <div
                  className={`p-2 rounded-lg ${
                    article.status === "approved"
                      ? "bg-emerald-50"
                      : "bg-red-50"
                  }`}
                >
                  {article.status === "approved" ? (
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <FileText className="w-4 h-4 text-red-500" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 truncate">
                    {article.title}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {article.status === "approved" ? "อนุมัติแล้ว" : "ไม่อนุมัติ"}{" "}
                    &middot; {article.category}
                  </p>
                </div>
                <p className="text-xs text-slate-400 flex-shrink-0">
                  {article.reviewed_at
                    ? new Date(article.reviewed_at).toLocaleDateString("th", {
                        day: "numeric",
                        month: "short",
                      })
                    : ""}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
