import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { Check, TrendingUp, BadgeCheck, Calendar, CheckCircle, Video } from "lucide-react";

const MEETING_TYPE_CONFIG: Record<string, { label: string; iconName: string; color: string; bg: string }> = {
  "30_day": { label: "ตรวจสอบ 30 วัน", iconName: "event_available", color: "text-blue-600", bg: "bg-blue-50" },
  "60_day": { label: "ทบทวนความก้าวหน้า 60 วัน", iconName: "trending_up", color: "text-amber-600", bg: "bg-amber-50" },
  "90_day": { label: "ประเมินผลรวม 90 วัน", iconName: "verified", color: "text-emerald-600", bg: "bg-emerald-50" },
  meeting_general: { label: "การประชุมทั่วไป", iconName: "event_available", color: "text-slate-600", bg: "bg-slate-50" },
  one_on_one_30: { label: "One on One 30 วัน", iconName: "event_available", color: "text-blue-600", bg: "bg-blue-50" },
  one_on_one_60: { label: "One on One 60 วัน", iconName: "trending_up", color: "text-amber-600", bg: "bg-amber-50" },
  one_on_one_90: { label: "One on One 90 วัน", iconName: "verified", color: "text-emerald-600", bg: "bg-emerald-50" },
};

function MeetingTypeIcon({ iconName, className }: { iconName: string; className?: string }) {
  switch (iconName) {
    case "event_available":
      return <Calendar className={className} />;
    case "trending_up":
      return <TrendingUp className={className} />;
    case "verified":
      return <BadgeCheck className={className} />;
    default:
      return <Calendar className={className} />;
  }
}

export default function EmployeeMeetingsPage() {
  const { user } = useAuth();

  const { data: meetings, isLoading } = useQuery({
    queryKey: ["meetings", user!.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("meetings")
        .select("*, profiles:manager_id(first_name, last_name, avatar_url, job_title)")
        .eq("employee_id", user!.id)
        .order("scheduled_date", { ascending: true });
      return data;
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const upcomingMeetings = meetings?.filter((m) => m.status === "scheduled") || [];
  const completedMeetings = meetings?.filter((m) => m.status === "completed") || [];

  // Calculate milestones timeline
  const milestoneSteps = ["30_day", "60_day", "90_day"];
  const completedSteps = milestoneSteps.filter((step) =>
    meetings?.some((m) => m.meeting_type === step && m.status === "completed")
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">การประชุมของฉัน</h1>
        <p className="text-slate-500 mt-1">ตารางการประชุมแบบตัวต่อตัวที่หัวหน้านัดหมายให้คุณ</p>
      </div>

      {/* Milestone Progress */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm mb-8">
        <h2 className="text-lg font-bold text-slate-900 mb-6">ความคืบหน้าการปฐมนิเทศ</h2>
        <div className="flex items-center justify-between relative">
          {/* Progress line */}
          <div className="absolute top-6 left-[16.5%] right-[16.5%] h-1 bg-slate-200 rounded-full">
            <div
              className="h-full bg-[#004F9F] rounded-full transition-all"
              style={{ width: `${(completedSteps.length / milestoneSteps.length) * 100}%` }}
            />
          </div>

          {milestoneSteps.map((step) => {
            const config = MEETING_TYPE_CONFIG[step];
            const isCompleted = completedSteps.includes(step);
            const isScheduled = upcomingMeetings.some((m) => m.meeting_type === step);
            const meeting = meetings?.find((m) => m.meeting_type === step);

            return (
              <div key={step} className="flex flex-col items-center relative z-10 flex-1">
                <div
                  className={`size-12 rounded-full flex items-center justify-center border-2 ${
                    isCompleted
                      ? "bg-[#004F9F] border-[#004F9F] text-white"
                      : isScheduled
                      ? "bg-white border-[#004F9F] text-[#004F9F]"
                      : "bg-white border-slate-200 text-slate-400"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <MeetingTypeIcon iconName={config.iconName} className="w-5 h-5" />
                  )}
                </div>
                <p className="text-sm font-bold text-slate-900 mt-3">{config.label}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isCompleted
                    ? `เสร็จสิ้นเมื่อ ${meeting?.completed_at ? new Date(meeting.completed_at).toLocaleDateString("th") : ""}`
                    : isScheduled
                    ? `นัดหมายวันที่ ${meeting?.scheduled_date ? new Date(meeting.scheduled_date).toLocaleDateString("th") : ""}`
                    : "ยังไม่นัดหมาย"}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        {/* Upcoming Meetings */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900">การประชุมที่กำลังจะมาถึง</h2>
          {upcomingMeetings.length > 0 ? (
            <div className="space-y-4">
              {upcomingMeetings.map((meeting) => {
                const config = MEETING_TYPE_CONFIG[meeting.meeting_type] || MEETING_TYPE_CONFIG["30_day"];
                const manager = meeting.profiles as {
                  first_name: string;
                  last_name: string;
                  avatar_url: string | null;
                  job_title: string;
                } | null;
                const date = new Date(meeting.scheduled_date);

                return (
                  <div key={meeting.id} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-lg ${config.bg}`}>
                        <MeetingTypeIcon iconName={config.iconName} className={`w-6 h-6 ${config.color}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-bold text-slate-900">{meeting.title}</h3>
                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider mt-1 ${config.bg} ${config.color}`}>
                              {config.label}
                            </span>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-slate-900">
                              {date.toLocaleDateString("th", { month: "short", day: "numeric", year: "numeric" })}
                            </p>
                            <p className="text-xs text-slate-500">
                              {date.toLocaleTimeString("th", { hour: "2-digit", minute: "2-digit" })}
                            </p>
                          </div>
                        </div>
                        {meeting.description && (
                          <p className="text-sm text-slate-500 mt-2">{meeting.description}</p>
                        )}
                        {manager && (
                          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100">
                            <div className="size-7 rounded-full bg-[#004F9F]/10 flex items-center justify-center">
                              {manager.avatar_url ? (
                                <img src={manager.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                              ) : (
                                <span className="text-[#004F9F] font-bold text-[10px]">
                                  {manager.first_name?.[0]}{manager.last_name?.[0]}
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-slate-500">
                              กับ <strong>{manager.first_name} {manager.last_name}</strong>
                            </span>
                          </div>
                        )}
                        {meeting.outlook_event_link && (
                          <a
                            href={meeting.outlook_event_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#004F9F]/10 text-[#004F9F] rounded-lg text-xs font-bold hover:bg-[#004F9F]/20 transition-colors mt-2"
                          >
                            <Video className="w-3.5 h-3.5" />
                            เข้าร่วมประชุม Teams
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm text-center">
              <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-400">ไม่มีการประชุมที่นัดหมายไว้</p>
              <p className="text-xs text-slate-400 mt-1">หัวหน้าของคุณจะนัดหมายการประชุมตามความเหมาะสม</p>
            </div>
          )}

          {/* Completed Meetings */}
          {completedMeetings.length > 0 && (
            <>
              <h2 className="text-xl font-bold text-slate-900 mt-8">การประชุมที่เสร็จสิ้นแล้ว</h2>
              <div className="space-y-3">
                {completedMeetings.map((meeting) => {
                  const config = MEETING_TYPE_CONFIG[meeting.meeting_type] || MEETING_TYPE_CONFIG["30_day"];
                  return (
                    <div
                      key={meeting.id}
                      className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center gap-4 opacity-75"
                    >
                      <div className="p-2 bg-emerald-50 rounded-lg">
                        <CheckCircle className="w-5 h-5 text-emerald-500" />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-sm font-bold text-slate-900">{meeting.title}</h4>
                        <p className="text-xs text-slate-500">{config.label}</p>
                      </div>
                      <p className="text-xs text-slate-400">
                        {meeting.completed_at ? new Date(meeting.completed_at).toLocaleDateString("th") : ""}
                      </p>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
