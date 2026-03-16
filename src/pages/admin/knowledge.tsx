import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { supabase } from "@/lib/supabase";
import { ChevronRight, Clock } from "lucide-react";
import { KnowledgeReviewQueue } from "@/components/knowledge/knowledge-review-queue";

export default function AdminKnowledgePage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-knowledge"],
    queryFn: async () => {
      const [{ data: pendingArticles }, { data: recentReviewed }] = await Promise.all([
        supabase
          .from("knowledge_articles")
          .select("*, profiles:author_id(first_name, last_name, avatar_url)")
          .eq("status", "pending")
          .order("created_at", { ascending: true }),
        supabase
          .from("knowledge_articles")
          .select("*, profiles:author_id(first_name, last_name, avatar_url)")
          .in("status", ["approved", "rejected"])
          .not("reviewed_at", "is", null)
          .order("reviewed_at", { ascending: false })
          .limit(10),
      ]);
      return { pendingArticles: pendingArticles || [], recentReviewed: recentReviewed || [] };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const { pendingArticles, recentReviewed } = data || { pendingArticles: [], recentReviewed: [] };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <Link to="/admin" className="hover:text-[#004F9F] transition-colors">
          ผู้ดูแลระบบ
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-900 font-medium">คลังความรู้</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            จัดการคลังความรู้
          </h1>
          <p className="text-slate-500 mt-1">
            ตรวจสอบและอนุมัติบทความจากพนักงาน
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm text-slate-500">
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-amber-500" />
            {pendingArticles.length} รออนุมัติ
          </span>
        </div>
      </div>

      <KnowledgeReviewQueue
        pendingArticles={pendingArticles as any}
        recentReviewed={recentReviewed as any}
      />
    </div>
  );
}
