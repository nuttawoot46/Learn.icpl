import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

interface CalendarEvent {
  id: string;
  subject: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
  showAs: string;
}

interface CalendarPickerProps {
  targetDate: Date | null;
  onSelect: (datetime: string, durationMinutes: number) => void;
  onCalendarNotConnected: () => void;
}

function getMonday(d: Date): Date {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(date.getFullYear(), date.getMonth(), diff);
}

const TIME_SLOTS: string[] = [];
for (let h = 9; h < 17; h++) {
  TIME_SLOTS.push(
    `${h.toString().padStart(2, "0")}:00`,
    `${h.toString().padStart(2, "0")}:30`
  );
}

const DAY_NAMES = ["จ.", "อ.", "พ.", "พฤ.", "ศ."];

export function CalendarPicker({
  targetDate,
  onSelect,
  onCalendarNotConnected,
}: CalendarPickerProps) {
  const [weekStart, setWeekStart] = useState<Date>(() =>
    getMonday(targetDate || new Date())
  );
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    const start = weekStart.toISOString();
    const end = new Date(
      weekStart.getTime() + 5 * 24 * 60 * 60 * 1000
    ).toISOString();

    try {
      const res = await fetch(
        `/api/calendar/events?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`
      );
      if (res.status === 403) {
        const body = await res.json();
        if (body.error === "CALENDAR_NOT_CONNECTED") {
          onCalendarNotConnected();
          return;
        }
      }
      if (!res.ok) throw new Error("Failed to fetch calendar");
      const data = await res.json();
      setEvents(data.events || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [weekStart, onCalendarNotConnected]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const weekDays = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });

  const isSlotBusy = (day: Date, time: string): boolean => {
    const [h, m] = time.split(":").map(Number);
    const slotStart = new Date(day);
    slotStart.setHours(h, m, 0, 0);
    const slotEnd = new Date(slotStart.getTime() + 30 * 60 * 1000);

    return events.some((event) => {
      const eventStart = new Date(event.start.dateTime);
      const eventEnd = new Date(event.end.dateTime);
      return slotStart < eventEnd && slotEnd > eventStart;
    });
  };

  const isPast = (day: Date, time: string): boolean => {
    const [h, m] = time.split(":").map(Number);
    const slotDate = new Date(day);
    slotDate.setHours(h, m, 0, 0);
    return slotDate < new Date();
  };

  const getEventAtSlot = (
    day: Date,
    time: string
  ): CalendarEvent | undefined => {
    const [h, m] = time.split(":").map(Number);
    const slotStart = new Date(day);
    slotStart.setHours(h, m, 0, 0);
    const slotEnd = new Date(slotStart.getTime() + 30 * 60 * 1000);

    return events.find((event) => {
      const eventStart = new Date(event.start.dateTime);
      const eventEnd = new Date(event.end.dateTime);
      return slotStart < eventEnd && slotEnd > eventStart;
    });
  };

  const handleSlotClick = (day: Date, time: string) => {
    const [h, m] = time.split(":").map(Number);
    const datetime = new Date(day);
    datetime.setHours(h, m, 0, 0);
    const isoString = datetime.toISOString();
    setSelectedSlot(isoString);
    onSelect(isoString, 60);
  };

  const navigateWeek = (direction: number) => {
    setWeekStart((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + direction * 7);
      return next;
    });
    setSelectedSlot(null);
  };

  const weekLabel = `${weekDays[0].toLocaleDateString("th", { day: "numeric", month: "short" })} - ${weekDays[4].toLocaleDateString("th", { day: "numeric", month: "short", year: "numeric" })}`;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Navigation */}
      <div className="flex items-center justify-between p-4 border-b border-slate-200">
        <button
          type="button"
          onClick={() => navigateWeek(-1)}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-slate-600" />
        </button>
        <h3 className="text-sm font-bold text-slate-900">{weekLabel}</h3>
        <button
          type="button"
          onClick={() => navigateWeek(1)}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-slate-600" />
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 text-[#004F9F] animate-spin" />
          <span className="ml-2 text-sm text-slate-500">
            กำลังโหลดปฏิทิน...
          </span>
        </div>
      ) : error ? (
        <div className="p-6 text-center">
          <p className="text-sm text-red-500">{error}</p>
          <button
            type="button"
            onClick={fetchEvents}
            className="mt-2 text-sm text-[#004F9F] font-bold hover:underline"
          >
            ลองใหม่
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase w-16">
                  เวลา
                </th>
                {weekDays.map((day, i) => (
                  <th
                    key={i}
                    className="px-2 py-2 text-center text-[10px] font-bold text-slate-500 uppercase"
                  >
                    <div>{DAY_NAMES[i]}</div>
                    <div className="text-slate-900 text-sm font-bold">
                      {day.getDate()}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TIME_SLOTS.map((time) => (
                <tr key={time} className="border-t border-slate-100">
                  <td className="px-3 py-1 text-[10px] text-slate-400 font-mono">
                    {time}
                  </td>
                  {weekDays.map((day, i) => {
                    const busy = isSlotBusy(day, time);
                    const past = isPast(day, time);
                    const event = busy ? getEventAtSlot(day, time) : undefined;
                    const slotDate = new Date(day);
                    const [h, m] = time.split(":").map(Number);
                    slotDate.setHours(h, m, 0, 0);
                    const isSelected =
                      selectedSlot === slotDate.toISOString();

                    return (
                      <td key={i} className="px-1 py-0.5">
                        {past ? (
                          <div className="h-7 rounded bg-slate-50" />
                        ) : busy ? (
                          <div
                            className="h-7 rounded bg-red-50 border border-red-100 flex items-center justify-center"
                            title={event?.subject || "ไม่ว่าง"}
                          >
                            <span className="text-[9px] text-red-400 truncate px-1">
                              {event?.subject || "ไม่ว่าง"}
                            </span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSlotClick(day, time)}
                            className={`w-full h-7 rounded border transition-all ${
                              isSelected
                                ? "bg-[#004F9F] border-[#004F9F] text-white text-[9px] font-bold"
                                : "bg-emerald-50 border-emerald-100 hover:bg-[#004F9F]/10 hover:border-[#004F9F]/30"
                            }`}
                          >
                            {isSelected ? "เลือก" : ""}
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedSlot && (
        <div className="p-4 border-t border-slate-200 bg-[#004F9F]/5">
          <p className="text-sm text-slate-700">
            เลือกเวลา:{" "}
            <strong>
              {new Date(selectedSlot).toLocaleDateString("th", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}{" "}
              {new Date(selectedSlot).toLocaleTimeString("th", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </strong>{" "}
            (60 นาที)
          </p>
        </div>
      )}
    </div>
  );
}
