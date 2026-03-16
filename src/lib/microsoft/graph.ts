import { getMicrosoftAccessToken } from "./tokens";

const GRAPH_BASE = "https://graph.microsoft.com/v1.0";

export interface CalendarEvent {
  id: string;
  subject: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
  isAllDay: boolean;
  showAs: string;
  webLink: string;
  onlineMeeting?: { joinUrl: string } | null;
}

interface CalendarEventsResponse {
  value: CalendarEvent[];
}

async function graphFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ data: T | null; error: string | null }> {
  const accessToken = await getMicrosoftAccessToken();
  if (!accessToken) {
    return { data: null, error: "NO_CALENDAR_PERMISSION" };
  }

  try {
    const response = await fetch(`${GRAPH_BASE}${endpoint}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (response.status === 429) {
      const retryAfter = response.headers.get("Retry-After") || "5";
      return {
        data: null,
        error: `Rate limited. Retry after ${retryAfter} seconds.`,
      };
    }

    if (!response.ok) {
      const errorBody = (await response.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      return {
        data: null,
        error:
          errorBody?.error?.message || `Graph API error: ${response.status}`,
      };
    }

    const data = await response.json();
    return { data: data as T, error: null };
  } catch (err) {
    return {
      data: null,
      error: `Network error: ${err instanceof Error ? err.message : "Unknown"}`,
    };
  }
}

/**
 * Fetch calendar events for the current user in a date range.
 */
export async function getCalendarEvents(
  startDate: string,
  endDate: string
): Promise<{ events: CalendarEvent[]; error: string | null }> {
  const params = new URLSearchParams({
    startDateTime: startDate,
    endDateTime: endDate,
    $top: "50",
    $select:
      "id,subject,start,end,isAllDay,showAs,webLink,onlineMeeting",
    $orderby: "start/dateTime",
  });

  const { data, error } = await graphFetch<CalendarEventsResponse>(
    `/me/calendarView?${params.toString()}`
  );

  return { events: data?.value || [], error };
}

/**
 * Create a new calendar event with an attendee (the employee).
 */
export async function createCalendarEvent(params: {
  subject: string;
  body: string;
  startDateTime: string;
  endDateTime: string;
  attendeeEmail: string;
  attendeeName: string;
  timeZone?: string;
  isOnlineMeeting?: boolean;
}): Promise<{ event: CalendarEvent | null; error: string | null }> {
  const timeZone = params.timeZone || "Asia/Bangkok";

  const eventPayload = {
    subject: params.subject,
    body: {
      contentType: "HTML",
      content: params.body,
    },
    start: {
      dateTime: params.startDateTime,
      timeZone,
    },
    end: {
      dateTime: params.endDateTime,
      timeZone,
    },
    attendees: [
      {
        emailAddress: {
          address: params.attendeeEmail,
          name: params.attendeeName,
        },
        type: "required",
      },
    ],
    isOnlineMeeting: params.isOnlineMeeting ?? true,
    onlineMeetingProvider: "teamsForBusiness",
  };

  const { data, error } = await graphFetch<CalendarEvent>("/me/events", {
    method: "POST",
    body: JSON.stringify(eventPayload),
  });

  return { event: data, error };
}

/**
 * Delete (cancel) a calendar event.
 */
export async function deleteCalendarEvent(
  eventId: string
): Promise<{ error: string | null }> {
  const accessToken = await getMicrosoftAccessToken();
  if (!accessToken) return { error: "NO_CALENDAR_PERMISSION" };

  try {
    const response = await fetch(`${GRAPH_BASE}/me/events/${eventId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!response.ok && response.status !== 204) {
      return { error: `Failed to delete event: ${response.status}` };
    }

    return { error: null };
  } catch (err) {
    return {
      error: `Network error: ${err instanceof Error ? err.message : "Unknown"}`,
    };
  }
}
