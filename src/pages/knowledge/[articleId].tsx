import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import {
  ChevronRight,
  FileText,
  Link2,
  Video,
  Eye,
  Calendar,
  ExternalLink,
  Pencil,
  ArrowLeft,
  Clock,
  Send,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const STATUS_CONFIG: Record<string, { badge: string; label: string; icon: React.ReactNode }> = {
  draft: { badge: "bg-slate-100 text-slate-500", label: "แบบร่าง", icon: <Clock className="w-3.5 h-3.5" /> },
  pending: { badge: "bg-amber-100 text-amber-700", label: "รออนุมัติ", icon: <Send className="w-3.5 h-3.5" /> },
  approved: { badge: "bg-emerald-100 text-emerald-700", label: "เผยแพร่แล้ว", icon: <CheckCircle className="w-3.5 h-3.5" /> },
  rejected: { badge: "bg-red-100 text-red-700", label: "ไม่อนุมัติ", icon: <AlertCircle className="w-3.5 h-3.5" /> },
};

function getYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match?.[1] || null;
}

export default function KnowledgeArticlePage() {
  const { articleId } = useParams();
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["knowledge-article", articleId, user!.id],
    queryFn: async () => {
      const { data: article } = await supabase
        .from("knowledge_articles")
        .select("*, profiles:author_id(first_name, last_name, avatar_url, job_title)")
        .eq("id", articleId!)
        .single();

      if (!article) throw new Error("Article not found");

      // Check permissions
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user!.id)
        .single();

      const isOwner = article.author_id === user!.id;
      const isAdmin = profile?.role === "hr_admin";

      // Increment view for approved articles
      if (article.status === "approved") {
        await supabase.rpc("increment_view_count", { article_id: articleId });
      }

      return { article, isOwner, isAdmin };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  if (!data?.article) return <div className="text-center py-16"><p className="text-slate-500">ไม่พบบทความ</p></div>;

  const { article, isOwner, isAdmin } = data;

  // Only allow viewing: approved articles, or own articles, or hr_admin
  if (article.status !== "approved" && !isOwner && !isAdmin) {
    return <div className="text-center py-16"><p className="text-slate-500">ไม่พบบทความ</p></div>;
  }

  const author = article.profiles as {
    first_name: string;
    last_name: string;
    avatar_url: string | null;
    job_title: string | null;
  } | null;

  const statusConfig = STATUS_CONFIG[article.status] || STATUS_CONFIG.draft;
  const youtubeId = article.video_url ? getYouTubeId(article.video_url) : null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <Link to="/knowledge" className="hover:text-[#004F9F] transition-colors">
          คลังความรู้
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-900 font-medium line-clamp-1">{article.title}</span>
      </nav>

      <Link
        to="/knowledge"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-[#004F9F] font-semibold mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        กลับไปคลังความรู้
      </Link>

      {/* Status banner for non-approved */}
      {article.status !== "approved" && (
        <div className={`rounded-lg p-3 mb-6 flex items-center gap-2 ${statusConfig.badge}`}>
          {statusConfig.icon}
          <span className="text-sm font-semibold">{statusConfig.label}</span>
          {article.status === "rejected" && article.review_comment && (
            <span className="text-sm ml-2">&middot; {article.review_comment}</span>
          )}
          {isOwner && (article.status === "draft" || article.status === "rejected") && (
            <Link
              to={`/knowledge/${articleId}/edit`}
              className="ml-auto inline-flex items-center gap-1 text-xs font-bold hover:underline"
            >
              <Pencil className="w-3 h-3" />
              แก้ไข
            </Link>
          )}
        </div>
      )}

      {/* Article header */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Thumbnail */}
        {article.thumbnail_url && (
          <div className="aspect-video bg-slate-100">
            <img
              src={article.thumbnail_url}
              alt=""
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-6 md:p-8">
          {/* Category & Type badges */}
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-[#004F9F]/10 text-[#004F9F]">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-500">
              {article.content_type === "article" ? (
                <FileText className="w-3.5 h-3.5" />
              ) : article.content_type === "link" ? (
                <Link2 className="w-3.5 h-3.5" />
              ) : (
                <Video className="w-3.5 h-3.5" />
              )}
              {article.content_type === "article"
                ? "บทความ"
                : article.content_type === "link"
                  ? "ลิงก์"
                  : "วิดีโอ"}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight mb-4">
            {article.title}
          </h1>

          {/* Author & meta */}
          <div className="flex items-center gap-4 pb-6 border-b border-slate-100 mb-6">
            {author && (
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-full bg-[#004F9F]/10 flex items-center justify-center">
                  {author.avatar_url ? (
                    <img
                      src={author.avatar_url}
                      alt=""
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-[#004F9F] font-bold text-sm">
                      {author.first_name?.[0]}
                      {author.last_name?.[0]}
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {author.first_name} {author.last_name}
                  </p>
                  {author.job_title && (
                    <p className="text-xs text-slate-500">{author.job_title}</p>
                  )}
                </div>
              </div>
            )}
            <div className="ml-auto flex items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" />
                {article.view_count} ครั้ง
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(article.published_at || article.created_at).toLocaleDateString(
                  "th",
                  { day: "numeric", month: "long", year: "numeric" }
                )}
              </span>
            </div>
          </div>

          {/* Video embed */}
          {article.content_type === "video" && article.video_url && (
            <div className="mb-6">
              {youtubeId ? (
                <div className="aspect-video rounded-lg overflow-hidden bg-black">
                  <iframe
                    src={`https://www.youtube.com/embed/${youtubeId}`}
                    title={article.title}
                    className="w-full h-full"
                    allowFullScreen
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  />
                </div>
              ) : (
                <a
                  href={article.video_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-3 bg-[#004F9F]/10 text-[#004F9F] rounded-lg font-bold text-sm hover:bg-[#004F9F]/20 transition-colors"
                >
                  <Video className="w-5 h-5" />
                  ดูวิดีโอ
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          )}

          {/* Link card */}
          {article.content_type === "link" && article.external_url && (
            <a
              href={article.external_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-4 bg-[#004F9F]/5 border border-[#004F9F]/20 rounded-lg mb-6 hover:bg-[#004F9F]/10 transition-colors group"
            >
              <div className="p-3 bg-[#004F9F]/10 rounded-lg">
                <Link2 className="w-6 h-6 text-[#004F9F]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-[#004F9F] group-hover:underline truncate">
                  {article.external_url}
                </p>
                <p className="text-xs text-slate-500">คลิกเพื่อเปิดลิงก์</p>
              </div>
              <ExternalLink className="w-5 h-5 text-[#004F9F] flex-shrink-0" />
            </a>
          )}

          {/* Article content */}
          {article.content && (
            <div className="prose prose-slate max-w-none">
              <div className="whitespace-pre-wrap text-slate-700 leading-relaxed">
                {article.content}
              </div>
            </div>
          )}

          {/* Tags */}
          {article.tags && article.tags.length > 0 && (
            <div className="mt-8 pt-6 border-t border-slate-100">
              <div className="flex items-center gap-2 flex-wrap">
                {article.tags.map((tag: string) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
