import { Link } from "react-router";
import {
  FileText,
  Link2,
  Video,
  Eye,
  Calendar,
  ChevronRight,
  Clock,
  CheckCircle,
  AlertCircle,
  Send,
} from "lucide-react";

interface KnowledgeArticle {
  id: string;
  title: string;
  content_type: string;
  category: string;
  thumbnail_url: string | null;
  view_count: number;
  published_at: string | null;
  created_at: string;
  status: string;
  profiles: {
    first_name: string;
    last_name: string;
    avatar_url: string | null;
  } | null;
}

const CONTENT_TYPE_ICON: Record<string, { icon: React.ReactNode; label: string }> = {
  article: { icon: <FileText className="w-4 h-4" />, label: "บทความ" },
  link: { icon: <Link2 className="w-4 h-4" />, label: "ลิงก์" },
  video: { icon: <Video className="w-4 h-4" />, label: "วิดีโอ" },
};

const CATEGORY_COLORS: Record<string, string> = {
  ทั่วไป: "bg-slate-100 text-slate-600",
  เทคนิคการทำงาน: "bg-blue-100 text-blue-700",
  ความปลอดภัย: "bg-red-100 text-red-700",
  นโยบายบริษัท: "bg-purple-100 text-purple-700",
  เทคโนโลยี: "bg-cyan-100 text-cyan-700",
  การพัฒนาตนเอง: "bg-amber-100 text-amber-700",
  อื่นๆ: "bg-slate-100 text-slate-600",
};

const STATUS_CONFIG: Record<string, { badge: string; label: string; icon: React.ReactNode }> = {
  draft: { badge: "bg-slate-100 text-slate-500", label: "แบบร่าง", icon: <Clock className="w-3 h-3" /> },
  pending: { badge: "bg-amber-100 text-amber-700", label: "รออนุมัติ", icon: <Send className="w-3 h-3" /> },
  approved: { badge: "bg-emerald-100 text-emerald-700", label: "เผยแพร่", icon: <CheckCircle className="w-3 h-3" /> },
  rejected: { badge: "bg-red-100 text-red-700", label: "ไม่อนุมัติ", icon: <AlertCircle className="w-3 h-3" /> },
};

export function KnowledgeCard({
  article,
  showStatus = false,
}: {
  article: KnowledgeArticle;
  showStatus?: boolean;
}) {
  const typeConfig = CONTENT_TYPE_ICON[article.content_type] || CONTENT_TYPE_ICON.article;
  const catColor = CATEGORY_COLORS[article.category] || CATEGORY_COLORS["ทั่วไป"];
  const statusConfig = STATUS_CONFIG[article.status] || STATUS_CONFIG.draft;
  const author = article.profiles;
  const date = article.published_at || article.created_at;

  return (
    <Link
      to={`/knowledge/${article.id}`}
      className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-[#004F9F]/20 transition-all group overflow-hidden flex flex-col"
    >
      {/* Thumbnail */}
      {article.thumbnail_url ? (
        <div className="aspect-video bg-slate-100 overflow-hidden">
          <img
            src={article.thumbnail_url}
            alt=""
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      ) : (
        <div className="aspect-video bg-gradient-to-br from-[#004F9F]/5 to-[#004F9F]/10 flex items-center justify-center">
          <div className="text-[#004F9F]/30">
            {article.content_type === "video" ? (
              <Video className="w-12 h-12" />
            ) : article.content_type === "link" ? (
              <Link2 className="w-12 h-12" />
            ) : (
              <FileText className="w-12 h-12" />
            )}
          </div>
        </div>
      )}

      <div className="p-4 flex-1 flex flex-col">
        {/* Badges */}
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${catColor}`}>
            {article.category}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-50 text-slate-500">
            {typeConfig.icon}
            {typeConfig.label}
          </span>
          {showStatus && (
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${statusConfig.badge}`}>
              {statusConfig.icon}
              {statusConfig.label}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="font-bold text-slate-900 group-hover:text-[#004F9F] transition-colors line-clamp-2 mb-2">
          {article.title}
        </h3>

        {/* Meta */}
        <div className="mt-auto flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            {author && (
              <div className="flex items-center gap-1.5">
                <div className="size-5 rounded-full bg-[#004F9F]/10 flex items-center justify-center">
                  {author.avatar_url ? (
                    <img src={author.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <span className="text-[#004F9F] font-bold text-[8px]">
                      {author.first_name?.[0]}{author.last_name?.[0]}
                    </span>
                  )}
                </div>
                <span>{author.first_name}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            {article.status === "approved" && (
              <span className="flex items-center gap-1">
                <Eye className="w-3 h-3" />
                {article.view_count}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {new Date(date).toLocaleDateString("th", { day: "numeric", month: "short" })}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
