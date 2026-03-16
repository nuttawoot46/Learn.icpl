import { useState } from "react";
import { Link } from "react-router";
import { Play, FileText, CheckCircle, Clock, Eye } from "lucide-react";
import { ModuleActionMenu } from "@/components/manager/module-action-menu";
import { FilterBar } from "@/components/ui/filter-bar";

interface Module {
  id: string;
  title: string;
  status: string;
  type: string;
  video_url: string | null;
  created_at: string;
  training_tracks: { id: string; title: string } | null;
}

const MODULE_STATUS_OPTIONS = [
  { value: "published", label: "เผยแพร่แล้ว" },
  { value: "draft", label: "แบบร่าง" },
];

export function ModuleListWithFilter({ modules }: { modules: Module[] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filtered = modules.filter((mod) => {
    const matchSearch = !search || mod.title.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || mod.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <>
      <FilterBar
        searchPlaceholder="ค้นหาบทเรียน..."
        statusOptions={MODULE_STATUS_OPTIONS}
        onSearchChange={setSearch}
        onStatusChange={setStatusFilter}
        searchValue={search}
        statusValue={statusFilter}
      />

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider rounded-t-xl">
          <div className="col-span-5">บทเรียน</div>
          <div className="col-span-2">หลักสูตร</div>
          <div className="col-span-2">สถานะ</div>
          <div className="col-span-2">สร้างเมื่อ</div>
          <div className="col-span-1"></div>
        </div>

        {filtered.length > 0 ? filtered.map((mod) => {
          const track = mod.training_tracks as { id: string; title: string } | null;
          const isPublished = mod.status === "published";
          return (
            <div
              key={mod.id}
              className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-slate-100 last:border-b-0 hover:bg-slate-50/50 transition-colors items-center"
            >
              <div className="col-span-5 flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  mod.video_url ? "bg-purple-50" : "bg-[#004F9F]/10"
                }`}>
                  {mod.video_url ? (
                    <Play className="w-5 h-5 text-purple-500" />
                  ) : (
                    <FileText className="w-5 h-5 text-[#004F9F]" />
                  )}
                </div>
                <div className="min-w-0">
                  <Link
                    to={`/modules/${mod.id}`}
                    className="text-sm font-bold text-slate-900 hover:text-[#004F9F] transition-colors truncate block"
                  >
                    {mod.title}
                  </Link>
                  <p className="text-xs text-slate-500 truncate">{mod.type}</p>
                </div>
              </div>
              <div className="col-span-2">
                {track ? (
                  <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md truncate block w-fit max-w-full">
                    {track.title}
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">-</span>
                )}
              </div>
              <div className="col-span-2">
                {isPublished ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                    <CheckCircle className="w-3.5 h-3.5" />
                    เผยแพร่แล้ว
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
                    <Clock className="w-3.5 h-3.5" />
                    แบบร่าง
                  </span>
                )}
              </div>
              <div className="col-span-2">
                <span className="text-xs text-slate-500">
                  {new Date(mod.created_at).toLocaleDateString("th", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div className="col-span-1 flex items-center justify-end gap-1">
                <Link
                  to={`/modules/${mod.id}`}
                  className="p-2 text-slate-400 hover:text-[#004F9F] hover:bg-[#004F9F]/5 rounded-lg transition-colors"
                  title="ดูบทเรียน"
                >
                  <Eye className="w-4 h-4" />
                </Link>
                <ModuleActionMenu moduleId={mod.id} isPublished={isPublished} />
              </div>
            </div>
          );
        }) : (
          <div className="px-6 py-12 text-center text-slate-400 text-sm">
            ไม่พบบทเรียนที่ตรงกับเงื่อนไข
          </div>
        )}
      </div>
    </>
  );
}
