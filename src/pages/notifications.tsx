import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { NotificationList } from "@/components/notifications/notification-list";

export default function NotificationsPage() {
  const { user } = useAuth();

  const { data: notifications, isLoading } = useQuery({
    queryKey: ["notifications", user!.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("notifications")
        .select("*, sender:sender_id(first_name, last_name, avatar_url)")
        .eq("recipient_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(50);
      return data;
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  return (
    <div className="p-8 page-enter">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">การแจ้งเตือน</h1>
            <p className="text-sm text-slate-500 mt-1">การแจ้งเตือนทั้งหมดของคุณ</p>
          </div>
        </div>

        <NotificationList notifications={notifications || []} />
      </div>
    </div>
  );
}
