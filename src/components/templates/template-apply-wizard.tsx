import { useState, useTransition } from "react";
import { applyTemplate } from "@/lib/actions/templates";
import { Check, ChevronRight, ArrowLeft, CheckCircle } from "lucide-react";

interface Template {
  id: string;
  title: string;
  description: string | null;
  job_title: string;
  department: string | null;
  onboarding_template_items: { id: string; content_type: string; is_required: boolean }[];
}

interface Employee {
  id: string;
  first_name: string;
  last_name: string;
  job_title: string | null;
  department: string | null;
  avatar_url: string | null;
}

export function TemplateApplyWizard({
  templates,
  employees,
}: {
  templates: Template[];
  employees: Employee[];
}) {
  const [step, setStep] = useState(1);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [selectedEmployees, setSelectedEmployees] = useState<Set<string>>(new Set());
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isPending, startTransition] = useTransition();

  const template = templates.find((t) => t.id === selectedTemplate);
  const requiredCount = template?.onboarding_template_items?.filter((i) => i.is_required).length || 0;
  const totalItems = template?.onboarding_template_items?.length || 0;

  const filteredEmployees = employees.filter((e) => {
    const name = `${e.first_name} ${e.last_name}`.toLowerCase();
    return name.includes(searchQuery.toLowerCase());
  });

  function toggleEmployee(id: string) {
    setSelectedEmployees((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectAllFiltered() {
    setSelectedEmployees((prev) => {
      const next = new Set(prev);
      filteredEmployees.forEach((e) => next.add(e.id));
      return next;
    });
  }

  function handleApply() {
    if (!selectedTemplate || selectedEmployees.size === 0) return;
    startTransition(async () => {
      await applyTemplate({
        templateId: selectedTemplate,
        employeeIds: Array.from(selectedEmployees),
        startDate,
      });
    });
  }

  return (
    <div>
      {/* Step Indicator */}
      <div className="flex items-center gap-4 mb-8">
        {[
          { num: 1, label: "เลือกเทมเพลต" },
          { num: 2, label: "เลือกพนักงาน" },
          { num: 3, label: "ยืนยัน" },
        ].map((s) => (
          <div key={s.num} className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                step >= s.num
                  ? "bg-[#004F9F] text-white"
                  : "bg-slate-100 text-slate-400"
              }`}
            >
              {step > s.num ? (
                <Check className="w-5 h-5" />
              ) : (
                s.num
              )}
            </div>
            <span
              className={`text-sm font-medium ${
                step >= s.num ? "text-slate-900" : "text-slate-400"
              }`}
            >
              {s.label}
            </span>
            {s.num < 3 && <div className="w-12 h-px bg-slate-200" />}
          </div>
        ))}
      </div>

      {/* Step 1: Select Template */}
      {step === 1 && (
        <div className="space-y-4">
          {templates.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
              <p className="text-slate-500">ยังไม่มีเทมเพลต กรุณาสร้างเทมเพลตก่อน</p>
            </div>
          ) : (
            templates.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setSelectedTemplate(t.id);
                  setStep(2);
                }}
                className={`w-full text-left bg-white rounded-xl border-2 p-5 transition-all hover:shadow-md ${
                  selectedTemplate === t.id
                    ? "border-[#004F9F] bg-[#004F9F]/5"
                    : "border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-lg">{t.title}</h3>
                    {t.description && (
                      <p className="text-sm text-slate-500 mt-1">{t.description}</p>
                    )}
                    <div className="flex gap-3 mt-3">
                      <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs font-medium">
                        {t.job_title}
                      </span>
                      {t.department && (
                        <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs font-medium">
                          {t.department}
                        </span>
                      )}
                      <span className="text-xs text-slate-400">
                        {t.onboarding_template_items?.length || 0} รายการ
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300" />
                </div>
              </button>
            ))
          )}
        </div>
      )}

      {/* Step 2: Select Employees */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="flex gap-3">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3 text-sm"
              placeholder="ค้นหาพนักงาน..."
            />
            <button
              onClick={selectAllFiltered}
              className="text-sm text-[#004F9F] font-medium hover:underline px-3"
            >
              เลือกทั้งหมด
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 max-h-96 overflow-y-auto custom-scrollbar">
            {filteredEmployees.map((emp) => (
              <label
                key={emp.id}
                className="flex items-center gap-4 p-4 hover:bg-slate-50 cursor-pointer transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selectedEmployees.has(emp.id)}
                  onChange={() => toggleEmployee(emp.id)}
                  className="rounded border-slate-300 text-[#004F9F] focus:ring-[#004F9F]"
                />
                <div className="w-9 h-9 rounded-full bg-[#004F9F]/10 flex items-center justify-center shrink-0 overflow-hidden">
                  {emp.avatar_url ? (
                    <img src={emp.avatar_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-[#004F9F] text-xs font-bold">
                      {emp.first_name[0]}{emp.last_name[0]}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold">
                    {emp.first_name} {emp.last_name}
                  </p>
                  <p className="text-xs text-slate-400">
                    {emp.job_title || "-"} | {emp.department || "-"}
                  </p>
                </div>
              </label>
            ))}
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              onClick={() => setStep(1)}
              className="text-sm text-slate-600 hover:text-[#004F9F] font-medium flex items-center gap-1"
            >
              <ArrowLeft className="w-5 h-5" />
              ย้อนกลับ
            </button>
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500">
                เลือก {selectedEmployees.size} คน
              </span>
              <button
                onClick={() => setStep(3)}
                disabled={selectedEmployees.size === 0}
                className="bg-[#004F9F] hover:bg-[#004F9F]/90 text-white font-bold py-2.5 px-5 rounded-lg text-sm disabled:opacity-60 transition-all"
              >
                ถัดไป
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && template && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h3 className="font-bold mb-4">สรุปการ Assign</h3>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  เทมเพลต
                </p>
                <p className="font-semibold">{template.title}</p>
                <p className="text-sm text-slate-500">
                  {requiredCount} รายการที่ต้องเรียน จาก {totalItems} รายการ
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  พนักงาน
                </p>
                <p className="font-semibold">{selectedEmployees.size} คน</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {Array.from(selectedEmployees)
                    .slice(0, 5)
                    .map((id) => {
                      const emp = employees.find((e) => e.id === id);
                      return emp ? (
                        <span key={id} className="bg-slate-100 px-2 py-0.5 rounded text-xs">
                          {emp.first_name}
                        </span>
                      ) : null;
                    })}
                  {selectedEmployees.size > 5 && (
                    <span className="text-xs text-slate-400">
                      +{selectedEmployees.size - 5} คน
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-600 mb-2">วันเริ่มต้น</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3 text-sm"
              />
              <p className="text-xs text-slate-400 mt-1">
                กำหนดส่งจะคำนวณจากวันเริ่มต้น + จำนวนวันที่กำหนดในแต่ละรายการ
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              onClick={() => setStep(2)}
              className="text-sm text-slate-600 hover:text-[#004F9F] font-medium flex items-center gap-1"
            >
              <ArrowLeft className="w-5 h-5" />
              ย้อนกลับ
            </button>
            <button
              onClick={handleApply}
              disabled={isPending}
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-8 rounded-lg text-sm flex items-center gap-2 transition-colors disabled:opacity-60"
            >
              {isPending ? (
                <>
                  <div className="loader !w-5 !h-5 !border-2" />
                  กำลังสร้าง...
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  ยืนยัน Assign
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
