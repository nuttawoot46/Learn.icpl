import { Link } from "react-router";
import { useState } from "react";
import { BookOpen, Clock, Video, MousePointerClick, RefreshCw, Play, Inbox, Briefcase, GraduationCap } from "lucide-react";

interface Module {
  id: string;
  title: string;
  type: string;
  duration_minutes: number;
  category: string | null;
}

interface Progress {
  module_id: string;
  status: string;
}

const STATUS_MAP: Record<string, { badge: string; label: string; iconBg: string; border: string }> = {
  completed: {
    badge: "bg-emerald-100 text-emerald-700",
    label: "เสร็จสิ้น",
    iconBg: "bg-emerald-100 text-emerald-600",
    border: "",
  },
  in_progress: {
    badge: "bg-[#004F9F]/10 text-[#004F9F]",
    label: "กำลังเรียน",
    iconBg: "bg-blue-100 text-[#004F9F]",
    border: "border-l-4 border-l-[#004F9F]",
  },
  not_started: {
    badge: "bg-slate-100 text-slate-500",
    label: "ยังไม่เริ่ม",
    iconBg: "bg-slate-100 text-slate-400",
    border: "",
  },
};

const OJT_TABS = [
  { id: "department", label: "ฝึกอบรมตามแผนก", icon: "business" },
  { id: "indept", label: "ฝึกอบรมเชิงลึก", icon: "school" },
];

export function ModuleList({
  modules,
  progressMap,
  hasCategories,
}: {
  modules: Module[];
  progressMap: Record<string, Progress>;
  hasCategories: boolean;
}) {
  const [activeTab, setActiveTab] = useState("department");

  const filteredModules = hasCategories
    ? modules.filter((m) => m.category === activeTab)
    : modules;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <h2 className="text-xl font-bold text-slate-900">บทเรียนในหลักสูตร</h2>
      </div>

      {/* OJT Tabs */}
      {hasCategories && (
        <div className="flex gap-1 bg-slate-100 p-1 rounded-lg w-fit">
          {OJT_TABS.map((tab) => {
            const tabModules = modules.filter((m) => m.category === tab.id);
            const tabCompleted = tabModules.filter((m) => progressMap[m.id]?.status === "completed").length;
            const TabIcon = tab.icon === "business" ? Briefcase : GraduationCap;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-bold transition-all ${
                  activeTab === tab.id
                    ? "bg-white text-[#004F9F] shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <TabIcon className="w-4 h-4" />
                {tab.label}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  activeTab === tab.id ? "bg-[#004F9F]/10 text-[#004F9F]" : "bg-slate-200 text-slate-500"
                }`}>
                  {tabCompleted}/{tabModules.length}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Module Cards */}
      {filteredModules.map((mod) => {
        const modProgress = progressMap[mod.id];
        const status = modProgress?.status || "not_started";
        const statusConfig = STATUS_MAP[status] || STATUS_MAP["not_started"];

        return (
          <div
            key={mod.id}
            className={`bg-white rounded-xl p-5 shadow-sm border border-slate-200 flex flex-col md:flex-row items-center gap-6 group hover:border-[#004F9F]/30 transition-all ${statusConfig.border}`}
          >
            <div
              className={`size-16 rounded-lg flex items-center justify-center shrink-0 ${statusConfig.iconBg}`}
            >
              <BookOpen className="w-8 h-8" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-wrap justify-center md:justify-start items-center gap-2 mb-1">
                <h3 className="text-lg font-bold text-slate-900">{mod.title}</h3>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${statusConfig.badge}`}
                >
                  {statusConfig.label}
                </span>
              </div>
              <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  {mod.duration_minutes} mins
                </span>
                <span className="flex items-center gap-1.5">
                  {mod.type === "video" ? <Video className="w-4 h-4" /> : <MousePointerClick className="w-4 h-4" />}
                  {mod.type === "video" ? "บทเรียนวิดีโอ" : "บทเรียนเชิงปฏิสัมพันธ์"}
                </span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              {status === "completed" ? (
                <Link
                  to={`/modules/${mod.id}`}
                  className="flex items-center justify-center gap-2 px-6 py-2.5 border border-slate-200 rounded-lg font-bold text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <RefreshCw className="w-5 h-5" />
                  ทบทวน
                </Link>
              ) : (
                <Link
                  to={`/modules/${mod.id}`}
                  className="flex items-center justify-center gap-2 px-6 py-2.5 bg-[#004F9F] text-white rounded-lg font-bold text-sm hover:brightness-110 shadow-lg shadow-[#004F9F]/20 transition-all"
                >
                  <Play className="w-5 h-5" />
                  {status === "in_progress" ? "เรียนต่อ" : "เริ่มเรียน"}
                </Link>
              )}
            </div>
          </div>
        );
      })}

      {filteredModules.length === 0 && (
        <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm text-center">
          <Inbox className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-sm text-slate-400">ยังไม่มีบทเรียนในหมวดหมู่นี้</p>
        </div>
      )}
    </section>
  );
}
