import { useState } from "react";
import { Link } from "react-router";
import {
  Clock,
  CheckCircle,
  MinusCircle,
  AlertTriangle,
  PlayCircle,
  Pointer,
  FileQuestion,
  Route,
  GraduationCap,
  Clock as ClockIcon,
  Paperclip,
  AlertCircle,
  Play,
  Inbox,
} from "lucide-react";

interface JourneyItem {
  id: string;
  title: string;
  status: "request" | "done" | "no_need";
  contentType: "video" | "interactive" | "assessment" | "track";
  moduleId: string | null;
  assignmentContentType: "track" | "module";
  contentId: string;
  dueDate: string | null;
  durationMinutes: number;
  hasQuiz: boolean;
  hasApprovedEvidence: boolean;
  hasPendingEvidence: boolean;
  evidenceCount: number;
  assignedAt: string;
}

const statusConfig = {
  request: {
    label: "ต้องเรียน",
    bg: "bg-amber-50",
    border: "border-amber-200",
    badge: "bg-amber-100 text-amber-700",
    iconColor: "text-amber-500",
  },
  done: {
    label: "เสร็จแล้ว",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    badge: "bg-emerald-100 text-emerald-700",
    iconColor: "text-emerald-500",
  },
  no_need: {
    label: "ไม่ต้องเรียน",
    bg: "bg-slate-50",
    border: "border-slate-200",
    badge: "bg-slate-100 text-slate-500",
    iconColor: "text-slate-400",
  },
};

const filterOptions = [
  { value: "all", label: "ทั้งหมด" },
  { value: "request", label: "ต้องเรียน" },
  { value: "done", label: "เสร็จแล้ว" },
  { value: "no_need", label: "ไม่ต้องเรียน" },
];

function isOverdue(dueDate: string | null): boolean {
  if (!dueDate) return false;
  return new Date(dueDate) < new Date(new Date().toISOString().split("T")[0]);
}

function getDaysUntilDue(dueDate: string | null): number | null {
  if (!dueDate) return null;
  const diff = new Date(dueDate).getTime() - new Date(new Date().toISOString().split("T")[0]).getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function StatusIcon({ status, overdue }: { status: "request" | "done" | "no_need"; overdue: boolean }) {
  if (overdue) return <AlertTriangle className="w-5 h-5 text-red-500" />;
  switch (status) {
    case "request":
      return <Clock className="w-5 h-5 text-amber-500" />;
    case "done":
      return <CheckCircle className="w-5 h-5 text-emerald-500" />;
    case "no_need":
      return <MinusCircle className="w-5 h-5 text-slate-400" />;
  }
}

function ContentIcon({ type }: { type: string }) {
  switch (type) {
    case "video":
      return <PlayCircle className="w-5 h-5 text-slate-400" />;
    case "interactive":
      return <Pointer className="w-5 h-5 text-slate-400" />;
    case "assessment":
      return <FileQuestion className="w-5 h-5 text-slate-400" />;
    case "track":
      return <Route className="w-5 h-5 text-slate-400" />;
    default:
      return <GraduationCap className="w-5 h-5 text-slate-400" />;
  }
}

export function JourneyBoard({ items }: { items: JourneyItem[] }) {
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredItems = items
    .filter((item) => filter === "all" || item.status === filter)
    .filter((item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

  // Sort: overdue first, then by due date, then by status priority
  const sortedItems = [...filteredItems].sort((a, b) => {
    // Status priority: request > done > no_need
    const statusOrder = { request: 0, done: 1, no_need: 2 };
    if (statusOrder[a.status] !== statusOrder[b.status]) {
      return statusOrder[a.status] - statusOrder[b.status];
    }
    // Overdue items first within same status
    if (a.dueDate && b.dueDate) {
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }
    return 0;
  });

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex gap-2">
          {filterOptions.map((opt) => {
            const count = items.filter(
              (i) => opt.value === "all" || i.status === opt.value
            ).length;
            return (
              <button
                key={opt.value}
                onClick={() => setFilter(opt.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filter === opt.value
                    ? "bg-[#004F9F] text-white shadow-lg shadow-[#004F9F]/20"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {opt.label} ({count})
              </button>
            );
          })}
        </div>
        <div className="flex-1" />
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="rounded-lg border-slate-200 bg-white focus:border-[#004F9F] focus:ring-[#004F9F] p-2.5 text-sm w-64"
          placeholder="ค้นหา..."
        />
      </div>

      {/* Items List */}
      {sortedItems.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <Inbox className="w-12 h-12 text-slate-300 mb-3 mx-auto" />
          <p className="text-slate-400 font-medium">ไม่พบรายการ</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedItems.map((item) => {
            const config = statusConfig[item.status];
            const overdue = item.status === "request" && isOverdue(item.dueDate);
            const daysLeft = getDaysUntilDue(item.dueDate);
            const isUrgent = daysLeft !== null && daysLeft <= 3 && daysLeft >= 0;
            const linkHref = item.assignmentContentType === "module" && item.moduleId
              ? `/modules/${item.moduleId}`
              : item.assignmentContentType === "track"
              ? `/tracks/${item.contentId}`
              : "#";

            return (
              <div
                key={item.id}
                className={`bg-white rounded-xl border p-5 flex items-center gap-5 transition-all hover:shadow-md ${
                  overdue
                    ? "border-red-300 bg-red-50/30"
                    : isUrgent && item.status === "request"
                    ? "border-amber-300 bg-amber-50/30"
                    : "border-slate-200"
                }`}
              >
                {/* Status Icon */}
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    overdue ? "bg-red-100" : config.bg
                  }`}
                >
                  <StatusIcon status={item.status} overdue={overdue} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <ContentIcon type={item.contentType} />
                    <h3 className="text-sm font-bold truncate">{item.title}</h3>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${config.badge}`}>
                      {config.label}
                    </span>
                    {item.durationMinutes > 0 && (
                      <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                        <ClockIcon className="w-3 h-3" />
                        {item.durationMinutes} นาที
                      </span>
                    )}
                    {item.hasQuiz && (
                      <span className="text-[10px] text-purple-500 flex items-center gap-0.5 font-medium">
                        <FileQuestion className="w-3 h-3" />
                        มีแบบทดสอบ
                      </span>
                    )}
                    {item.evidenceCount > 0 && (
                      <span
                        className={`text-[10px] flex items-center gap-0.5 font-medium ${
                          item.hasApprovedEvidence
                            ? "text-emerald-500"
                            : item.hasPendingEvidence
                            ? "text-amber-500"
                            : "text-slate-400"
                        }`}
                      >
                        <Paperclip className="w-3 h-3" />
                        หลักฐาน ({item.evidenceCount})
                      </span>
                    )}
                  </div>
                </div>

                {/* Due Date */}
                <div className="text-right shrink-0">
                  {item.dueDate && (
                    <div>
                      {overdue ? (
                        <span className="text-xs font-bold text-red-600 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          เกินกำหนด
                        </span>
                      ) : isUrgent ? (
                        <span className="text-xs font-bold text-amber-600">
                          อีก {daysLeft} วัน
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">
                          {new Date(item.dueDate).toLocaleDateString("th-TH", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Action */}
                {item.status === "request" && (
                  <Link
                    to={linkHref}
                    className="bg-[#004F9F] hover:bg-[#004F9F]/90 text-white font-bold py-2 px-4 rounded-lg text-sm shrink-0 flex items-center gap-1 transition-all"
                  >
                    <Play className="w-5 h-5" />
                    เรียน
                  </Link>
                )}
                {item.status === "done" && (
                  <Link
                    to={linkHref}
                    className="border border-slate-200 text-slate-600 font-medium py-2 px-4 rounded-lg text-sm shrink-0 hover:bg-slate-50 transition-colors"
                  >
                    ทบทวน
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
