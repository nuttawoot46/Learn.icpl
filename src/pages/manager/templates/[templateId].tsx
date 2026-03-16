import { useQuery } from "@tanstack/react-query";
import { Link, useParams, useLocation } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { TemplateDetailActions } from "@/components/templates/template-detail-actions";
import { ArrowLeft, Briefcase, Building2, List } from "lucide-react";

export default function TemplateDetailPage() {
  const { templateId } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const basePath = location.pathname.startsWith("/admin") ? "/admin/templates" : "/manager/templates";

  const { data, isLoading } = useQuery({
    queryKey: ["template-detail", templateId],
    queryFn: async () => {
      const { data: template } = await supabase
        .from("onboarding_templates")
        .select("*")
        .eq("id", templateId!)
        .single();

      if (!template) return { template: null, items: [], contentMap: new Map() };

      const { data: items } = await supabase
        .from("onboarding_template_items")
        .select("*")
        .eq("template_id", templateId!)
        .order("sequence");

      // Resolve content titles
      const trackIds = items?.filter((i) => i.content_type === "track").map((i) => i.content_id) || [];
      const moduleIds = items?.filter((i) => i.content_type === "module").map((i) => i.content_id) || [];

      const [{ data: tracks }, { data: modules }] = await Promise.all([
        trackIds.length > 0
          ? supabase.from("training_tracks").select("id, title").in("id", trackIds)
          : Promise.resolve({ data: [] as { id: string; title: string }[] }),
        moduleIds.length > 0
          ? supabase.from("modules").select("id, title, training_tracks(title)").in("id", moduleIds)
          : Promise.resolve({ data: [] as { id: string; title: string; training_tracks: unknown }[] }),
      ]);

      const contentMap = new Map<string, { title: string; parent?: string }>();
      tracks?.forEach((t) => contentMap.set(t.id, { title: t.title }));
      modules?.forEach((m) =>
        contentMap.set(m.id, {
          title: m.title,
          parent: (m.training_tracks as unknown as { title: string } | null)?.title,
        })
      );

      return { template, items: items || [], contentMap };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const { template, items, contentMap } = data || { template: null, items: [], contentMap: new Map() };

  if (!template) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-slate-500">ไม่พบเทมเพลต</p>
      </div>
    );
  }

  return (
    <div className="p-8 page-enter">
      <div className="max-w-4xl mx-auto">
        <Link
          to={basePath}
          className="flex items-center gap-2 text-slate-600 hover:text-[#004F9F] transition-colors group mb-6"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-semibold">กลับไปรายการเทมเพลต</span>
        </Link>

        {/* Header */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold">{template.title}</h1>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    template.is_active
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {template.is_active ? "ใช้งาน" : "ปิดใช้งาน"}
                </span>
              </div>
              {template.description && (
                <p className="text-sm text-slate-500 mb-3">{template.description}</p>
              )}
              <div className="flex gap-4">
                <span className="text-sm text-slate-600 flex items-center gap-1">
                  <Briefcase className="w-5 h-5" />
                  {template.job_title}
                </span>
                {template.department && (
                  <span className="text-sm text-slate-600 flex items-center gap-1">
                    <Building2 className="w-5 h-5" />
                    {template.department}
                  </span>
                )}
              </div>
            </div>
            <TemplateDetailActions templateId={templateId!} isActive={template.is_active} basePath={basePath} />
          </div>
        </div>

        {/* Items */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-bold mb-4 flex items-center gap-2">
            <List className="w-5 h-5 text-[#004F9F]" />
            รายการเนื้อหา ({items.length})
          </h2>

          {items.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">ไม่มีรายการ</p>
          ) : (
            <div className="space-y-3">
              {items.map((item, i) => {
                const content = contentMap.get(item.content_id);
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg border border-slate-100"
                  >
                    <span className="bg-[#004F9F] text-white text-xs font-bold rounded-full w-7 h-7 flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold">{content?.title || "Unknown"}</p>
                      <p className="text-[10px] text-slate-400">
                        {item.content_type === "track" ? "Track" : "Module"}
                        {content?.parent ? ` | ${content.parent}` : ""}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.is_required
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {item.is_required ? "ต้องเรียน" : "ไม่ต้องเรียน"}
                    </span>
                    <span className="text-xs text-slate-500">{item.due_days_offset} วัน</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
