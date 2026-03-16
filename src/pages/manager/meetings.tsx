import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { hasCalendarPermission } from "@/lib/microsoft/tokens";
import { ScheduleMeetingForm } from "@/components/manager/schedule-meeting-form";
import { MeetingActions, OjtBookingActions } from "@/components/manager/meeting-actions";
import { Calendar, Clock, CheckCircle, ListChecks, Video } from "lucide-react";

const MEETING_TYPE_LABELS: Record<string, string> = {
  "30_day": "ตรวจสอบ 30 วัน",
  "60_day": "ทบทวนความก้าวหน้า 60 วัน",
  "90_day": "ประเมินผลรวม 90 วัน",
  meeting_general: "การประชุมทั่วไป",
  one_on_one_30: "One on One 30 วัน",
  one_on_one_60: "One on One 60 วัน",
  one_on_one_90: "One on One 90 วัน",
};

export default function ManagerMeetingsPage() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["manager-meetings", user!.id],
    queryFn: async () => {
      const [{ data: employees }, { data: meetings }, { data: bookings }, calendarConnected] = await Promise.all([
        supabase.from("profiles").select("id, first_name, last_name, avatar_url, job_title, email, start_date").eq("manager_id", user!.id),
        supabase.from("meetings").select("*, profiles:employee_id(first_name, last_name, avatar_url)").eq("manager_id", user!.id).order("scheduled_date", { ascending: true }),
        supabase.from("ojt_bookings").select("*, profiles:employee_id(first_name, last_name, avatar_url)").eq("manager_id", user!.id).in("status", ["pending", "confirmed"]).order("preferred_date", { ascending: true }),
        hasCalendarPermission(),
      ]);
      return { employees: employees || [], meetings: meetings || [], bookings: bookings || [], calendarConnected };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const { employees, meetings, bookings, calendarConnected } = data || { employees: [], meetings: [], bookings: [], calendarConnected: false };
  const scheduledMeetings = meetings.filter((m) => m.status === "scheduled");
  const completedMeetings = meetings.filter((m) => m.status === "completed");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            จัดการการประชุม
          </h1>
          <p className="text-slate-500 mt-1">
            นัดหมายและจัดการการประชุมแบบตัวต่อตัวกับทีมของคุณ
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-full font-bold">
            <Calendar className="w-4 h-4" />
            {scheduledMeetings.length} รายการ
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-600 rounded-full font-bold">
            <Clock className="w-4 h-4" />
            {bookings.length} คำขอ OJT
          </span>
        </div>
      </div>

      {/* Schedule Form */}
      <div className="mb-8">
        <ScheduleMeetingForm employees={employees} calendarConnected={calendarConnected} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upcoming Meetings */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold text-slate-900">การประชุมที่กำลังจะมาถึง</h2>

          {scheduledMeetings.length > 0 ? (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">พนักงาน</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">ประเภท</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">วันที่</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {scheduledMeetings.map((meeting) => {
                      const emp = meeting.profiles as {
                        first_name: string;
                        last_name: string;
                        avatar_url: string | null;
                      } | null;
                      const date = new Date(meeting.scheduled_date);

                      return (
                        <tr key={meeting.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <div className="size-8 rounded-full bg-[#004F9F]/10 border border-[#004F9F]/20 flex items-center justify-center overflow-hidden">
                                {emp?.avatar_url ? (
                                  <img src={emp.avatar_url} alt="" className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-[#004F9F] font-bold text-[10px]">
                                    {emp?.first_name?.[0]}{emp?.last_name?.[0]}
                                  </span>
                                )}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-slate-900">
                                  {emp?.first_name} {emp?.last_name}
                                </p>
                                <p className="text-xs text-slate-500">{meeting.title}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 py-1 text-[10px] font-bold rounded uppercase bg-blue-100 text-blue-700">
                              {MEETING_TYPE_LABELS[meeting.meeting_type] || meeting.meeting_type}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                            <div>
                              {date.toLocaleDateString("th", { month: "short", day: "numeric" })}{" "}
                              {date.toLocaleTimeString("th", { hour: "2-digit", minute: "2-digit" })}
                            </div>
                            {meeting.outlook_event_link && (
                              <a
                                href={meeting.outlook_event_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[10px] text-[#004F9F] font-bold hover:underline mt-1"
                              >
                                <Video className="w-3 h-3" />
                                Teams
                              </a>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <MeetingActions meetingId={meeting.id} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm text-center">
              <Calendar className="w-9 h-9 text-slate-300 mb-2 mx-auto" />
              <p className="text-sm text-slate-400">ไม่มีการประชุมที่นัดหมายไว้ ใช้ฟอร์มด้านบนเพื่อนัดหมาย</p>
            </div>
          )}

          {/* Completed Meetings */}
          {completedMeetings.length > 0 && (
            <>
              <h2 className="text-xl font-bold text-slate-900 mt-8">การประชุมที่เสร็จสิ้นแล้ว</h2>
              <div className="space-y-3">
                {completedMeetings.map((meeting) => {
                  const emp = meeting.profiles as {
                    first_name: string;
                    last_name: string;
                  } | null;
                  return (
                    <div key={meeting.id} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center gap-4">
                      <div className="p-2 bg-emerald-50 rounded-lg">
                        <CheckCircle className="w-5 h-5 text-emerald-500" />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-sm font-bold text-slate-900">{meeting.title}</h4>
                        <p className="text-xs text-slate-500">
                          {emp?.first_name} {emp?.last_name} &middot; {MEETING_TYPE_LABELS[meeting.meeting_type]}
                        </p>
                      </div>
                      <p className="text-xs text-slate-400">
                        {meeting.completed_at ? new Date(meeting.completed_at).toLocaleDateString() : ""}
                      </p>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* OJT Booking Requests */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900">คำขอจอง OJT</h2>
          <div className="space-y-3">
            {bookings.map((booking) => {
              const emp = booking.profiles as {
                first_name: string;
                last_name: string;
                avatar_url: string | null;
              } | null;
              const statusColors: Record<string, string> = {
                pending: "bg-amber-100 text-amber-700",
                confirmed: "bg-blue-100 text-blue-700",
              };

              return (
                <div key={booking.id} className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="size-9 rounded-full bg-amber-100 flex items-center justify-center">
                      {booking.status === "pending" ? (
                        <Clock className="w-[18px] h-[18px] text-amber-600" />
                      ) : (
                        <CheckCircle className="w-[18px] h-[18px] text-amber-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{booking.title}</p>
                      <p className="text-xs text-slate-500">
                        {emp?.first_name} {emp?.last_name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="text-slate-500">
                      {new Date(booking.preferred_date).toLocaleDateString("th", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span className={`px-2 py-0.5 rounded font-bold uppercase ${statusColors[booking.status] || "bg-slate-100 text-slate-500"}`}>
                      {booking.status}
                    </span>
                  </div>
                  {booking.description && (
                    <p className="text-xs text-slate-500 mb-3">{booking.description}</p>
                  )}
                  <OjtBookingActions bookingId={booking.id} status={booking.status} />
                </div>
              );
            })}
            {bookings.length === 0 && (
              <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm text-center">
                <ListChecks className="w-9 h-9 text-slate-300 mb-2 mx-auto" />
                <p className="text-sm text-slate-400">ไม่มีคำขอ OJT ที่รอดำเนินการ</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
