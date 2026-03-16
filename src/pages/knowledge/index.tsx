import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { KnowledgeGrid } from "@/components/knowledge/knowledge-grid";
import { Plus, BookOpen } from "lucide-react";

export default function KnowledgePage() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["knowledge", user!.id],
    queryFn: async () => {
      const [{ data: approvedArticles }, { data: myArticles }] = await Promise.all([
        supabase
          .from("knowledge_articles")
          .select("*, profiles:author_id(first_name, last_name, avatar_url)")
          .eq("status", "approved")
          .order("published_at", { ascending: false }),
        supabase
          .from("knowledge_articles")
          .select("*, profiles:author_id(first_name, last_name, avatar_url)")
          .eq("author_id", user!.id)
          .order("created_at", { ascending: false }),
      ]);
      return { approvedArticles, myArticles };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const { approvedArticles, myArticles } = data || {};

  // Merge and deduplicate
  const articlesMap = new Map<string, NonNullable<typeof approvedArticles>[0]>();
  approvedArticles?.forEach((a) => articlesMap.set(a.id, a));
  myArticles?.forEach((a) => {
    if (!articlesMap.has(a.id)) articlesMap.set(a.id, a);
  });
  const allArticles = Array.from(articlesMap.values());

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            คลังความรู้
          </h1>
          <p className="text-slate-500 mt-1">
            บทความ ลิงก์ และวิดีโอที่เป็นประโยชน์จากทุกคนในองค์กร
          </p>
        </div>
        <Link
          to="/knowledge/create"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#004F9F] hover:bg-[#004F9F]/90 text-white font-bold rounded-lg text-sm shadow-lg shadow-[#004F9F]/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          สร้างบทความ
        </Link>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm mb-6">
        <span className="flex items-center gap-1.5 text-slate-500">
          <BookOpen className="w-4 h-4" />
          {approvedArticles?.length || 0} บทความ
        </span>
      </div>

      <KnowledgeGrid articles={allArticles as any} userId={user!.id} />
    </div>
  );
}
