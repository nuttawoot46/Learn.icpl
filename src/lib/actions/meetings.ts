import { supabase } from "@/lib/supabase";
import {
  createCalendarEvent,
  deleteCalendarEvent,
} from "@/lib/microsoft/graph";

export async function scheduleMeeting(data: {
  employeeId: string;
  meetingType: string;
  title: string;
  description: string;
  scheduledDate: string;
  durationMinutes?: number;
}) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const durationMinutes = data.durationMinutes || 60;
  const startDate = new Date(data.scheduledDate);
  const endDate = new Date(startDate.getTime() + durationMinutes * 60 * 1000);

  let outlookEventId: string | null = null;
  let outlookEventLink: string | null = null;

  // Attempt to create Outlook calendar event with invite
  const { data: employee } = await supabase
    .from("profiles")
    .select("email, first_name, last_name")
    .eq("id", data.employeeId)
    .single();

  if (employee?.email) {
    const { event } = await createCalendarEvent({
      subject: data.title,
      body: data.description || `${data.title} - EduPulse LMS`,
      startDateTime: startDate.toISOString(),
      endDateTime: endDate.toISOString(),
      attendeeEmail: employee.email,
      attendeeName: `${employee.first_name} ${employee.last_name}`.trim(),
    });

    if (event) {
      outlookEventId = event.id;
      outlookEventLink =
        event.onlineMeeting?.joinUrl || event.webLink || null;
    }
  }

  const { error } = await supabase.from("meetings").insert({
    manager_id: user.id,
    employee_id: data.employeeId,
    meeting_type: data.meetingType,
    title: data.title,
    description: data.description,
    scheduled_date: data.scheduledDate,
    status: "scheduled",
    outlook_event_id: outlookEventId,
    outlook_event_link: outlookEventLink,
  });

  if (error) throw error;

  return { outlookEventCreated: !!outlookEventId, outlookEventLink };
}

export async function completeMeeting(meetingId: string, notes: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  await supabase
    .from("meetings")
    .update({
      status: "completed",
      notes,
      completed_at: new Date().toISOString(),
    })
    .eq("id", meetingId)
    .eq("manager_id", user.id);
}

export async function cancelMeeting(meetingId: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Fetch the meeting to get the Outlook event ID
  const { data: meeting } = await supabase
    .from("meetings")
    .select("outlook_event_id")
    .eq("id", meetingId)
    .eq("manager_id", user.id)
    .single();

  // Cancel in Outlook if linked
  if (meeting?.outlook_event_id) {
    await deleteCalendarEvent(meeting.outlook_event_id);
  }

  await supabase
    .from("meetings")
    .update({ status: "cancelled" })
    .eq("id", meetingId)
    .eq("manager_id", user.id);
}

export async function confirmOjtBooking(bookingId: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  await supabase
    .from("ojt_bookings")
    .update({
      status: "confirmed",
      confirmed_at: new Date().toISOString(),
    })
    .eq("id", bookingId)
    .eq("manager_id", user.id);
}

export async function completeOjtBooking(bookingId: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  await supabase
    .from("ojt_bookings")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
    })
    .eq("id", bookingId)
    .eq("manager_id", user.id);
}
