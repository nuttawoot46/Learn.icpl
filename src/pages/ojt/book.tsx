import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { BookingForm } from "@/components/ojt/booking-form";
import { ChevronRight, CalendarX, Info } from "lucide-react";

export default function OjtBookingPage() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["ojt-booking", user!.id],
    queryFn: async () => {
      // Fetch current user's profile to get manager_id
      const { data: profile } = await supabase
        .from("profiles")
        .select("manager_id")
        .eq("id", user!.id)
        .single();

      // Fetch manager info
      let manager: { id: string; first_name: string; last_name: string } | null = null;
      if (profile?.manager_id) {
        const { data } = await supabase
          .from("profiles")
          .select("id, first_name, last_name")
          .eq("id", profile.manager_id)
          .single();
        manager = data;
      }

      // Fetch OJT modules and bookings in parallel
      const ojtTrackId = "a1000000-0000-0000-0000-000000000002";
      const [{ data: modules }, { data: bookings }] = await Promise.all([
        supabase.from("modules").select("id, title").eq("track_id", ojtTrackId).eq("status", "published").order("sequence"),
        supabase.from("ojt_bookings").select("*, profiles:manager_id(first_name, last_name)").eq("employee_id", user!.id).order("created_at", { ascending: false }),
      ]);

      return { manager, modules, bookings };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  const { manager, modules, bookings } = data || {};

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <Link to="/meetings" className="hover:text-[#004F9F] transition-colors">การประชุม</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-900 font-medium">จองเซสชัน OJT</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            จองเซสชัน OJT
          </h1>
          <p className="text-slate-500 mt-1">
            ขอนัดเซสชันฝึกปฏิบัติกับหัวหน้าของคุณ
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Booking Form */}
        <div className="lg:col-span-2">
          <BookingForm manager={manager || null} modules={modules || []} />
        </div>

        {/* Existing Bookings */}
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-slate-900">การจองของฉัน</h2>
          <div className="space-y-3">
            {bookings?.map((booking) => {
              const statusColors: Record<string, string> = {
                pending: "bg-amber-100 text-amber-700",
                confirmed: "bg-blue-100 text-blue-700",
                completed: "bg-emerald-100 text-emerald-700",
                cancelled: "bg-red-100 text-red-700",
              };
              const mgr = booking.profiles as { first_name: string; last_name: string } | null;

              return (
                <div key={booking.id} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                  <h4 className="text-sm font-bold text-slate-900 truncate">{booking.title}</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    {new Date(booking.preferred_date).toLocaleDateString("th", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  {mgr && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      กับ {mgr.first_name} {mgr.last_name}
                    </p>
                  )}
                  <span
                    className={`inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      statusColors[booking.status] || "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>
              );
            })}
            {(!bookings || bookings.length === 0) && (
              <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm text-center">
                <CalendarX className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-400">ยังไม่มีการจอง</p>
              </div>
            )}
          </div>

          {/* Help card */}
          <div className="bg-[#004F9F] rounded-xl p-6 text-white shadow-md">
            <Info className="w-6 h-6 mb-3" />
            <h4 className="font-bold mb-2">ขั้นตอนการจอง OJT</h4>
            <ol className="text-sm space-y-2 opacity-90">
              <li>1. ส่งคำขอจองเซสชัน</li>
              <li>2. หัวหน้าของคุณยืนยันเซสชัน</li>
              <li>3. เข้าร่วมเซสชันฝึกอบรม</li>
              <li>4. หัวหน้าบันทึกว่าเสร็จสิ้น</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
