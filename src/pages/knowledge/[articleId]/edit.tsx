import { useQuery } from "@tanstack/react-query";
import { Link, useParams, useNavigate } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { ChevronRight } from "lucide-react";
import { KnowledgeCreateForm } from "@/components/knowledge/knowledge-create-form";

export default function KnowledgeEditPage() {
  const { articleId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ["knowledge-edit", articleId, user!.id],
    queryFn: async () => {
      const { data: article } = await supabase
        .from("knowledge_articles")
        .select("*")
        .eq("id", articleId!)
        .single();

      if (!article) throw new Error("Article not found");

      // Only author can edit, and only draft/rejected
      if (article.author_id !== user!.id) {
        navigate("/knowledge");
        return null;
      }

      if (article.status !== "draft" && article.status !== "rejected") {
        navigate(`/knowledge/${articleId}`);
        return null;
      }

      return { article };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  if (!data?.article) return null;

  const { article } = data;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <Link to="/knowledge" className="hover:text-[#004F9F] transition-colors">
          คลังความรู้
        </Link>
        <ChevronRight className="w-4 h-4" />
        <Link
          to={`/knowledge/${articleId}`}
          className="hover:text-[#004F9F] transition-colors"
        >
          {article.title}
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-900 font-medium">แก้ไข</span>
      </nav>

      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          แก้ไขบทความ
        </h1>
        <p className="text-slate-500 mt-1">แก้ไขเนื้อหาและส่งอนุมัติอีกครั้ง</p>
      </div>

      {article.status === "rejected" && article.review_comment && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-red-700">
            <strong>เหตุผลที่ไม่อนุมัติ:</strong> {article.review_comment}
          </p>
        </div>
      )}

      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
        <KnowledgeCreateForm
          editData={{
            id: article.id,
            title: article.title,
            content_type: article.content_type,
            content: article.content,
            external_url: article.external_url,
            video_url: article.video_url,
            thumbnail_url: article.thumbnail_url,
            category: article.category,
            tags: article.tags || [],
          }}
        />
      </div>
    </div>
  );
}
