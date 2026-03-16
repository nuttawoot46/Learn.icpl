import { createAssignment } from "@/lib/actions/assignments";
import { useState, useTransition } from "react";
import { CheckCircle, Circle, ClipboardList, ChevronDown, BookOpen, FileText } from "lucide-react";

interface Employee {
  id: string;
  first_name: string;
  last_name: string;
}

interface Module {
  id: string;
  title: string;
  type: string;
}

interface Track {
  id: string;
  title: string;
  modules: Module[];
}

export function AssignmentWizard({
  employees,
  tracks,
}: {
  employees: Employee[];
  tracks: Track[];
}) {
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [expandedTrack, setExpandedTrack] = useState<string | null>(null);
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);

  const toggleEmployee = (id: string) => {
    setSelectedEmployees((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  const toggleTrack = (trackId: string) => {
    setExpandedTrack((prev) => (prev === trackId ? null : trackId));
  };

  const toggleModule = (moduleId: string) => {
    setSelectedModules((prev) =>
      prev.includes(moduleId) ? prev.filter((m) => m !== moduleId) : [...prev, moduleId]
    );
  };

  const selectAllModulesInTrack = (track: Track) => {
    const trackModuleIds = track.modules.map((m) => m.id);
    const allSelected = trackModuleIds.every((id) => selectedModules.includes(id));
    if (allSelected) {
      setSelectedModules((prev) => prev.filter((id) => !trackModuleIds.includes(id)));
    } else {
      setSelectedModules((prev) => [...new Set([...prev, ...trackModuleIds])]);
    }
  };

  const handleAssign = () => {
    if (!selectedEmployees.length || !selectedModules.length) return;
    setSuccess(false);
    startTransition(async () => {
      for (const moduleId of selectedModules) {
        await createAssignment({
          employeeIds: selectedEmployees,
          contentType: "module",
          contentId: moduleId,
        });
      }
      setSuccess(true);
      setSelectedEmployees([]);
      setSelectedModules([]);
      setExpandedTrack(null);
    });
  };

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Step 1: Employee Selection */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
            <span className="bg-[#004F9F]/10 text-[#004F9F] w-6 h-6 rounded-full flex items-center justify-center text-xs">
              1
            </span>
            เลือกพนักงาน
          </h2>
          {selectedEmployees.length > 0 && (
            <p className="text-xs text-[#004F9F] font-medium mb-2">
              เลือกแล้ว {selectedEmployees.length} คน
            </p>
          )}
          <div className="flex-1 space-y-2 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
            {employees.map((emp) => {
              const isSelected = selectedEmployees.includes(emp.id);
              return (
                <label
                  key={emp.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    isSelected
                      ? "border-[#004F9F] bg-[#004F9F]/5"
                      : "border-slate-100 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleEmployee(emp.id)}
                    className="rounded text-[#004F9F] focus:ring-[#004F9F] border-slate-300"
                  />
                  <span className="flex-1 text-sm font-medium">
                    {emp.first_name} {emp.last_name}
                  </span>
                </label>
              );
            })}
            {employees.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-4">ไม่พบพนักงาน</p>
            )}
          </div>
        </div>

        {/* Step 2: Content Selection - Tracks with expandable Modules */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
            <span className="bg-[#004F9F]/10 text-[#004F9F] w-6 h-6 rounded-full flex items-center justify-center text-xs">
              2
            </span>
            เลือกเนื้อหา
          </h2>
          {selectedModules.length > 0 && (
            <p className="text-xs text-[#004F9F] font-medium mb-2">
              เลือกแล้ว {selectedModules.length} บทเรียน
            </p>
          )}
          <div className="flex-1 space-y-2 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
            {tracks.map((track) => {
              const isExpanded = expandedTrack === track.id;
              const trackModuleIds = track.modules.map((m) => m.id);
              const selectedInTrack = trackModuleIds.filter((id) => selectedModules.includes(id)).length;
              const allSelected = trackModuleIds.length > 0 && selectedInTrack === trackModuleIds.length;

              return (
                <div key={track.id} className="border border-slate-200 rounded-lg overflow-hidden">
                  {/* Track Header */}
                  <button
                    type="button"
                    onClick={() => toggleTrack(track.id)}
                    className={`w-full text-left px-4 py-3 flex items-center gap-3 transition-colors ${
                      isExpanded ? "bg-[#004F9F]/5" : "hover:bg-slate-50"
                    }`}
                  >
                    <BookOpen className="w-4 h-4 text-[#004F9F] shrink-0" />
                    <span className="flex-1 text-sm font-bold truncate">{track.title}</span>
                    {selectedInTrack > 0 && (
                      <span className="text-[10px] font-bold bg-[#004F9F] text-white px-1.5 py-0.5 rounded-full shrink-0">
                        {selectedInTrack}
                      </span>
                    )}
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform shrink-0 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Expanded Modules */}
                  {isExpanded && (
                    <div className="border-t border-slate-100 bg-slate-50/50">
                      {/* Select All in Track */}
                      {track.modules.length > 0 && (
                        <label className="flex items-center gap-2 px-4 py-2 border-b border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors">
                          <input
                            type="checkbox"
                            checked={allSelected}
                            onChange={() => selectAllModulesInTrack(track)}
                            className="rounded text-[#004F9F] focus:ring-[#004F9F] border-slate-300"
                          />
                          <span className="text-xs font-bold text-slate-500">เลือกทั้งหมด</span>
                        </label>
                      )}

                      {track.modules.length > 0 ? (
                        track.modules.map((mod) => {
                          const isModSelected = selectedModules.includes(mod.id);
                          return (
                            <label
                              key={mod.id}
                              className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors ${
                                isModSelected
                                  ? "bg-[#004F9F]/5"
                                  : "hover:bg-slate-100"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isModSelected}
                                onChange={() => toggleModule(mod.id)}
                                className="rounded text-[#004F9F] focus:ring-[#004F9F] border-slate-300"
                              />
                              <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="text-sm font-medium truncate">{mod.title}</span>
                            </label>
                          );
                        })
                      ) : (
                        <p className="text-xs text-slate-400 px-4 py-3 text-center">
                          ยังไม่มีบทเรียนในหลักสูตรนี้
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {tracks.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-4">ไม่พบหลักสูตร</p>
            )}
          </div>
        </div>

        {/* Step 3: Summary & Assign */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
            <span className="bg-[#004F9F]/10 text-[#004F9F] w-6 h-6 rounded-full flex items-center justify-center text-xs">
              3
            </span>
            สรุปและมอบหมาย
          </h2>
          <div className="space-y-6">
            {/* Summary */}
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 space-y-2">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">สรุป</p>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">พนักงาน</span>
                <span className="font-bold">{selectedEmployees.length} คน</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">บทเรียน</span>
                <span className="font-bold">{selectedModules.length} บทเรียน</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAssign}
              disabled={isPending || !selectedEmployees.length || !selectedModules.length}
              className="w-full py-3 bg-[#004F9F] hover:bg-[#004F9F]/90 text-white font-bold rounded-lg shadow-lg shadow-[#004F9F]/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? (
                <>
                  <div className="loader !w-5 !h-5 !border-2" />
                  กำลังมอบหมาย...
                </>
              ) : (
                <>
                  <ClipboardList className="w-5 h-5" />
                  มอบหมายบทเรียน
                </>
              )}
            </button>
            {success && (
              <p className="text-center text-sm text-emerald-600 font-medium">
                สร้างการมอบหมายสำเร็จ!
              </p>
            )}
            <p className="text-center text-[10px] text-slate-400">
              การแจ้งเตือนจะถูกส่งทันทีทางอีเมลและการแจ้งเตือน LMS
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
