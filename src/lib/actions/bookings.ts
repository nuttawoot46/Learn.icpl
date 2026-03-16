import { supabase } from "@/lib/supabase";

export async function createOjtBooking(data: {
  managerId: string;
  moduleId?: string;
  title: string;
  description: string;
  preferredDate: string;
}) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("ojt_bookings").insert({
    employee_id: user.id,
    manager_id: data.managerId,
    module_id: data.moduleId || null,
    title: data.title,
    description: data.description,
    preferred_date: data.preferredDate,
    status: "pending",
  });

  if (error) throw error;
}

export async function cancelOjtBooking(bookingId: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  await supabase
    .from("ojt_bookings")
    .update({ status: "cancelled" })
    .eq("id", bookingId)
    .eq("employee_id", user.id);
}
