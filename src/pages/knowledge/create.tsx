import { Link } from "react-router";
import { ChevronRight } from "lucide-react";
import { KnowledgeCreateForm } from "@/components/knowledge/knowledge-create-form";

export default function KnowledgeCreatePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <Link to="/knowledge" className="hover:text-[#004F9F] transition-colors">
          คลังความรู้
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-900 font-medium">สร้างบทความใหม่</span>
      </nav>

      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          สร้างบทความใหม่
        </h1>
        <p className="text-slate-500 mt-1">
          แบ่งปันความรู้ให้กับทุกคนในองค์กร
        </p>
      </div>

      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
        <KnowledgeCreateForm />
      </div>
    </div>
  );
}
