import { useState } from "react";
import { KnowledgeCard } from "./knowledge-card";
import { FilterBar } from "@/components/ui/filter-bar";
import { FileText, BookOpen } from "lucide-react";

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
  author_id: string;
  profiles: {
    first_name: string;
    last_name: string;
    avatar_url: string | null;
  } | null;
}

const CATEGORY_OPTIONS = [
  { value: "ทั่วไป", label: "ทั่วไป" },
  { value: "เทคนิคการทำงาน", label: "เทคนิคการทำงาน" },
  { value: "ความปลอดภัย", label: "ความปลอดภัย" },
  { value: "นโยบายบริษัท", label: "นโยบายบริษัท" },
  { value: "เทคโนโลยี", label: "เทคโนโลยี" },
  { value: "การพัฒนาตนเอง", label: "การพัฒนาตนเอง" },
  { value: "อื่นๆ", label: "อื่นๆ" },
];

export function KnowledgeGrid({
  articles,
  userId,
}: {
  articles: KnowledgeArticle[];
  userId: string;
}) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [tab, setTab] = useState<"all" | "mine">("all");

  const filteredArticles = articles.filter((a) => {
    if (tab === "mine" && a.author_id !== userId) return false;
    if (tab === "all" && a.status !== "approved") return false;
    if (search && !a.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (categoryFilter && a.category !== categoryFilter) return false;
    return true;
  });

  const myArticles = articles.filter((a) => a.author_id === userId);
  const approvedCount = articles.filter((a) => a.status === "approved").length;

  return (
    <>
      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 bg-slate-100 rounded-lg p-1 w-fit">
        <button
          onClick={() => setTab("all")}
          className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
            tab === "all"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          ทั้งหมด
          <span className="ml-1.5 text-xs text-slate-400">({approvedCount})</span>
        </button>
        <button
          onClick={() => setTab("mine")}
          className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
            tab === "mine"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          ของฉัน
          <span className="ml-1.5 text-xs text-slate-400">({myArticles.length})</span>
        </button>
      </div>

      {/* Filter */}
      <FilterBar
        searchPlaceholder="ค้นหาบทความ..."
        statusOptions={CATEGORY_OPTIONS}
        onSearchChange={setSearch}
        onStatusChange={setCategoryFilter}
        searchValue={search}
        statusValue={categoryFilter}
      />

      {/* Grid */}
      {filteredArticles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((article) => (
            <KnowledgeCard
              key={article.id}
              article={article}
              showStatus={tab === "mine"}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">
            {search || categoryFilter
              ? "ไม่พบบทความที่ตรงกับเงื่อนไข"
              : tab === "mine"
                ? "คุณยังไม่มีบทความ"
                : "ยังไม่มีบทความในคลังความรู้"}
          </p>
        </div>
      )}
    </>
  );
}
