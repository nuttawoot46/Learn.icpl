import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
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
  ArrowRight,
} from "lucide-react";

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

export function NotificationBell({ userId }: { userId: string }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchNotifications() {
      const { data } = await supabase
        .from("notifications")
        .select("*, sender:sender_id(first_name, last_name, avatar_url)")
        .eq("recipient_id", userId)
        .order("created_at", { ascending: false })
        .limit(10);

      if (data) {
        setNotifications(data);
        setUnreadCount(data.filter((n: Notification) => !n.is_read).length);
      }
    }

    fetchNotifications();

    const channel = supabase
      .channel("notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `recipient_id=eq.${userId}`,
        },
        (payload) => {
          setNotifications((prev) => [payload.new as Notification, ...prev].slice(0, 10));
          setUnreadCount((prev) => prev + 1);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleNotificationClick(notification: Notification) {
    if (!notification.is_read) {
      setIsPending(true);
      await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", notification.id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notification.id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      setIsPending(false);
    }
    if (notification.action_url) {
      navigate(notification.action_url);
      setIsOpen(false);
    }
  }

  async function handleMarkAllRead() {
    setIsPending(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("recipient_id", user.id)
        .eq("is_read", false);
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
    setIsPending(false);
  }

  function getTimeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "เมื่อสักครู่";
    if (mins < 60) return `${mins} นาทีที่แล้ว`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} ชั่วโมงที่แล้ว`;
    const days = Math.floor(hours / 24);
    return `${days} วันที่แล้ว`;
  }

  function getNotificationIcon(type: string) {
    switch (type) {
      case "assignment_new":
      case "onboarding_assigned":
        return <ClipboardList className="w-4 h-4" />;
      case "quiz_completed":
      case "quiz_graded":
        return <FileQuestion className="w-4 h-4" />;
      case "submission_approved":
        return <CheckCircle className="w-4 h-4" />;
      case "submission_rejected":
        return <XCircle className="w-4 h-4" />;
      case "submission_pending":
        return <Upload className="w-4 h-4" />;
      case "comment_new":
        return <MessageSquare className="w-4 h-4" />;
      case "deadline_reminder":
      case "assignment_overdue":
        return <Clock className="w-4 h-4" />;
      case "meeting_scheduled":
        return <Calendar className="w-4 h-4" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  }

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg hover:bg-slate-100 transition-colors"
      >
        <Bell className="w-5 h-5 text-slate-600" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 animate-pulse">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">การแจ้งเตือน</h3>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                disabled={isPending}
                className="text-xs text-[#004F9F] hover:underline disabled:opacity-50"
              >
                อ่านทั้งหมด
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto custom-scrollbar">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-400">
                <BellOff className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                ไม่มีการแจ้งเตือน
              </div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleNotificationClick(n)}
                  className={`w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-slate-50 transition-colors border-b border-slate-50 ${
                    !n.is_read ? "bg-[#004F9F]/5" : ""
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      !n.is_read
                        ? "bg-[#004F9F]/10 text-[#004F9F]"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {getNotificationIcon(n.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm leading-snug ${
                        !n.is_read ? "font-semibold text-slate-900" : "text-slate-600"
                      }`}
                    >
                      {n.title}
                    </p>
                    {n.message && (
                      <p className="text-xs text-slate-400 mt-0.5 truncate">{n.message}</p>
                    )}
                    <p className="text-[10px] text-slate-400 mt-1">
                      {getTimeAgo(n.created_at)}
                    </p>
                  </div>
                  {!n.is_read && (
                    <div className="w-2 h-2 rounded-full bg-[#004F9F] shrink-0 mt-2" />
                  )}
                </button>
              ))
            )}
          </div>

          <div className="px-4 py-2 border-t border-slate-100">
            <a
              href="/notifications"
              onClick={(e) => { e.preventDefault(); navigate("/notifications"); setIsOpen(false); }}
              className="text-xs text-[#004F9F] hover:underline font-medium flex items-center justify-center gap-1"
            >
              ดูทั้งหมด
              <ArrowRight className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
