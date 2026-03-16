import { useTransition } from "react";
import { markAsRead, markAllAsRead } from "@/lib/actions/notifications";
import { useNavigate } from "react-router";
import {
  Bell,
  BellOff,
  ClipboardList,
  FileQuestion,
  CheckCircle,
  XCircle,
  Upload,
  MessageSquare,
  Clock,
  Calendar,
} from "lucide-react";
import type { ReactNode } from "react";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string | null;
  is_read: boolean;
  action_url: string | null;
  created_at: string;
  sender: {
    first_name: string;
    last_name: string;
    avatar_url: string | null;
  } | null;
}

function getNotificationIcon(type: string): { icon: ReactNode; bg: string; text: string } {
  switch (type) {
    case "assignment_new":
    case "onboarding_assigned":
      return { icon: <ClipboardList className="w-5 h-5" />, bg: "bg-blue-50", text: "text-blue-600" };
    case "quiz_completed":
    case "quiz_graded":
      return { icon: <FileQuestion className="w-5 h-5" />, bg: "bg-purple-50", text: "text-purple-600" };
    case "submission_approved":
      return { icon: <CheckCircle className="w-5 h-5" />, bg: "bg-emerald-50", text: "text-emerald-600" };
    case "submission_rejected":
      return { icon: <XCircle className="w-5 h-5" />, bg: "bg-red-50", text: "text-red-600" };
    case "submission_pending":
      return { icon: <Upload className="w-5 h-5" />, bg: "bg-amber-50", text: "text-amber-600" };
    case "comment_new":
      return { icon: <MessageSquare className="w-5 h-5" />, bg: "bg-indigo-50", text: "text-indigo-600" };
    case "deadline_reminder":
    case "assignment_overdue":
      return { icon: <Clock className="w-5 h-5" />, bg: "bg-red-50", text: "text-red-600" };
    case "meeting_scheduled":
      return { icon: <Calendar className="w-5 h-5" />, bg: "bg-teal-50", text: "text-teal-600" };
    default:
      return { icon: <Bell className="w-5 h-5" />, bg: "bg-slate-50", text: "text-slate-600" };
  }
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const mins = Math.floor(diff / 60000);

  if (mins < 1) return "เมื่อสักครู่";
  if (mins < 60) return `${mins} นาทีที่แล้ว`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ชั่วโมงที่แล้ว`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} วันที่แล้ว`;

  return date.toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function NotificationList({ notifications }: { notifications: Notification[] }) {
  const [isPending, startTransition] = useTransition();
  const navigate = useNavigate();

  function handleClick(n: Notification) {
    if (!n.is_read) {
      startTransition(async () => {
        await markAsRead(n.id);
      });
    }
    if (n.action_url) {
      navigate(n.action_url);
    }
  }

  function handleMarkAllRead() {
    startTransition(async () => {
      await markAllAsRead();
    });
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div>
      {unreadCount > 0 && (
        <div className="flex justify-end mb-4">
          <button
            onClick={handleMarkAllRead}
            disabled={isPending}
            className="text-sm text-[#004F9F] hover:underline font-medium disabled:opacity-50"
          >
            อ่านทั้งหมด ({unreadCount})
          </button>
        </div>
      )}

      {notifications.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <BellOff className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-400 font-medium">ยังไม่มีการแจ้งเตือน</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
          {notifications.map((n) => {
            const iconInfo = getNotificationIcon(n.type);
            return (
              <button
                key={n.id}
                onClick={() => handleClick(n)}
                className={`w-full text-left px-5 py-4 flex items-start gap-4 hover:bg-slate-50 transition-colors ${
                  !n.is_read ? "bg-[#004F9F]/5" : ""
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${iconInfo.bg} ${iconInfo.text}`}
                >
                  {iconInfo.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm leading-snug ${
                      !n.is_read ? "font-semibold text-slate-900" : "text-slate-700"
                    }`}
                  >
                    {n.title}
                  </p>
                  {n.message && (
                    <p className="text-sm text-slate-500 mt-1">{n.message}</p>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    {n.sender && (
                      <span className="text-xs text-slate-400">
                        จาก {n.sender.first_name} {n.sender.last_name}
                      </span>
                    )}
                    <span className="text-xs text-slate-400">{formatDate(n.created_at)}</span>
                  </div>
                </div>
                {!n.is_read && (
                  <div className="w-2.5 h-2.5 rounded-full bg-[#004F9F] shrink-0 mt-2" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
