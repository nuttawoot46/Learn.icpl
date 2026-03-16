import { scheduleMeeting } from "@/lib/actions/meetings";
import { useState, useTransition, useCallback } from "react";
import { Calendar, ArrowLeft, ArrowRight, CheckCircle } from "lucide-react";
import { CalendarPicker } from "./calendar-picker";
import { CalendarNotConnected } from "./calendar-not-connected";

interface Employee {
  id: string;
  first_name: string;
  last_name: string;
  start_date: string | null;
}

const MILESTONE_DAYS: Record<string, number> = {
  one_on_one_30: 30,
  one_on_one_60: 60,
  one_on_one_90: 90,
};

export function ScheduleMeetingForm({
  employees,
  calendarConnected,
}: {
  employees: Employee[];
  calendarConnected: boolean;
}) {
  const [step, setStep] = useState(1);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [meetingType, setMeetingType] = useState("meeting_general");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const [showCalendarNotConnected, setShowCalendarNotConnected] =
    useState(false);
  const [outlookResult, setOutlookResult] = useState<{
    created: boolean;
    link: string | null;
  } | null>(null);

  const meetingCategories = [
    {
      label: "การประชุม",
      options: [{ value: "meeting_general", label: "การประชุมทั่วไป" }],
    },
    {
      label: "One on One",
      options: [
        { value: "one_on_one_30", label: "One on One 30 วัน" },
        { value: "one_on_one_60", label: "One on One 60 วัน" },
        { value: "one_on_one_90", label: "One on One 90 วัน" },
      ],
    },
  ];

  const selectedEmp = employees.find((e) => e.id === selectedEmployee);
  const targetDate = (() => {
    if (!selectedEmp?.start_date || !MILESTONE_DAYS[meetingType]) return null;
    const start = new Date(selectedEmp.start_date);
    start.setDate(start.getDate() + MILESTONE_DAYS[meetingType]);
    return start;
  })();

  const canProceedToStep2 = selectedEmployee && meetingType && title;

  const handleCalendarSelect = useCallback(
    (datetime: string, _durationMinutes: number) => {
      setScheduledDate(datetime);
    },
    []
  );

  const handleCalendarNotConnected = useCallback(() => {
    setShowCalendarNotConnected(true);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee || !title || !scheduledDate) return;
    setSuccess(false);
    setOutlookResult(null);

    startTransition(async () => {
      const result = await scheduleMeeting({
        employeeId: selectedEmployee,
        meetingType,
        title,
        description,
        scheduledDate,
      });
      setSuccess(true);
      setOutlookResult({
        created: result?.outlookEventCreated || false,
        link: result?.outlookEventLink || null,
      });
      setStep(1);
      setSelectedEmployee("");
      setTitle("");
      setDescription("");
      setScheduledDate("");
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm"
    >
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
        <Calendar className="w-5 h-5 text-[#004F9F]" />
        นัดหมายการประชุมใหม่
      </h3>

      {/* Step indicator */}
      {calendarConnected && (
        <div className="flex items-center gap-2 mb-6">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`size-7 rounded-full flex items-center justify-center text-xs font-bold ${
                  step === s
                    ? "bg-[#004F9F] text-white"
                    : step > s
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-400"
                }`}
              >
                {step > s ? <CheckCircle className="w-4 h-4" /> : s}
              </div>
              <span
                className={`text-xs font-semibold ${step === s ? "text-slate-900" : "text-slate-400"}`}
              >
                {s === 1 ? "รายละเอียด" : "เลือกเวลา"}
              </span>
              {s < 2 && <div className="w-8 h-px bg-slate-200 mx-1" />}
            </div>
          ))}
        </div>
      )}

      {/* Step 1: Details */}
      {step === 1 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                พนักงาน
              </label>
              <select
                value={selectedEmployee}
                onChange={(e) => setSelectedEmployee(e.target.value)}
                required
                className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
              >
                <option value="">เลือกพนักงาน...</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.first_name} {emp.last_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                ประเภทการประชุม
              </label>
              <select
                value={meetingType}
                onChange={(e) => setMeetingType(e.target.value)}
                className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
              >
                {meetingCategories.map((cat) => (
                  <optgroup key={cat.label} label={cat.label}>
                    {cat.options.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                หัวข้อ
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="เช่น ตรวจสอบความคืบหน้ารายเดือน"
                className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
              />
            </div>

            {/* Show datetime-local picker if calendar not connected */}
            {!calendarConnected && (
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  วันที่และเวลา
                </label>
                <input
                  type="datetime-local"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  required
                  className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
                />
              </div>
            )}

            <div
              className={`space-y-2 ${!calendarConnected ? "md:col-span-2" : ""}`}
            >
              <label className="text-sm font-semibold text-slate-700">
                รายละเอียด (ไม่บังคับ)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                placeholder="วาระการประชุมหรือบันทึก..."
                className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3">
            {calendarConnected ? (
              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={!canProceedToStep2}
                className="px-6 py-2.5 bg-[#004F9F] hover:bg-[#004F9F]/90 text-white font-bold rounded-lg text-sm shadow-lg shadow-[#004F9F]/20 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                เลือกเวลาจากปฏิทิน
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={
                  isPending || !selectedEmployee || !title || !scheduledDate
                }
                className="px-6 py-2.5 bg-[#004F9F] hover:bg-[#004F9F]/90 text-white font-bold rounded-lg text-sm shadow-lg shadow-[#004F9F]/20 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPending ? (
                  <>
                    <div className="loader !w-4 !h-4 !border-2" />
                    กำลังนัดหมาย...
                  </>
                ) : (
                  <>
                    <Calendar className="w-[18px] h-[18px]" />
                    นัดหมายการประชุม
                  </>
                )}
              </button>
            )}
            {success && (
              <div className="flex flex-col gap-1">
                <span className="text-sm text-emerald-600 font-medium">
                  นัดหมายการประชุมสำเร็จ!
                </span>
                {outlookResult?.created && (
                  <span className="text-xs text-blue-600">
                    สร้าง Outlook event และส่ง invite แล้ว
                  </span>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {/* Step 2: Calendar Picker */}
      {step === 2 && (
        <>
          <button
            type="button"
            onClick={() => setStep(1)}
            className="flex items-center gap-1 text-sm text-slate-600 hover:text-[#004F9F] mb-4 font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            กลับแก้ไขรายละเอียด
          </button>

          <div className="mb-4 p-3 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-700">
              <strong>พนักงาน:</strong> {selectedEmp?.first_name}{" "}
              {selectedEmp?.last_name} &middot; <strong>หัวข้อ:</strong> {title}
            </p>
            {targetDate && (
              <p className="text-xs text-[#004F9F] mt-1">
                แนะนำวันที่ประมาณ:{" "}
                {targetDate.toLocaleDateString("th", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            )}
          </div>

          {showCalendarNotConnected ? (
            <CalendarNotConnected />
          ) : (
            <CalendarPicker
              targetDate={targetDate}
              onSelect={handleCalendarSelect}
              onCalendarNotConnected={handleCalendarNotConnected}
            />
          )}

          <div className="mt-4 flex items-center gap-3">
            <button
              type="submit"
              disabled={isPending || !scheduledDate}
              className="px-6 py-2.5 bg-[#004F9F] hover:bg-[#004F9F]/90 text-white font-bold rounded-lg text-sm shadow-lg shadow-[#004F9F]/20 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? (
                <>
                  <div className="loader !w-4 !h-4 !border-2" />
                  กำลังนัดหมาย...
                </>
              ) : (
                <>
                  <Calendar className="w-[18px] h-[18px]" />
                  นัดหมายและส่ง Outlook Invite
                </>
              )}
            </button>
          </div>
        </>
      )}
    </form>
  );
}
