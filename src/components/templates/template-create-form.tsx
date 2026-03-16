import { useState, useTransition } from "react";
import { saveTemplateWithItems } from "@/lib/actions/templates";
import { Info, LibraryBig, PlayCircle, PlusCircle, ListChecks, Inbox, ArrowUp, ArrowDown, X, Save, ChevronDown, Route as RouteIcon } from "lucide-react";

interface Track {
  id: string;
  title: string;
  type: string;
}

interface Module {
  id: string;
  title: string;
  track_id: string;
  type: string;
  duration_minutes: number;
  training_tracks: { title: string } | null;
}

interface TemplateItem {
  contentType: "track" | "module";
  contentId: string;
  contentTitle: string;
  parentTitle?: string;
  isRequired: boolean;
  dueDaysOffset: number;
}

export function TemplateCreateForm({
  tracks,
  modules,
  jobTitles,
  departments,
}: {
  tracks: Track[];
  modules: Module[];
  jobTitles: string[];
  departments: string[];
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [items, setItems] = useState<TemplateItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isPending, startTransition] = useTransition();

  const addedModuleIds = new Set(items.map((i) => i.contentId));
  const [expandedTracks, setExpandedTracks] = useState<Set<string>>(new Set());

  // Group modules by track, filtering out already-added and search results
  const query = searchQuery.toLowerCase();
  const groupedModules = tracks
    .map((track) => {
      const trackModules = modules.filter(
        (m) =>
          m.track_id === track.id &&
          !addedModuleIds.has(m.id) &&
          (m.title.toLowerCase().includes(query) || track.title.toLowerCase().includes(query))
      );
      return { track, modules: trackModules };
    })
    .filter((g) => g.modules.length > 0);

  function toggleTrack(trackId: string) {
    setExpandedTracks((prev) => {
      const next = new Set(prev);
      if (next.has(trackId)) next.delete(trackId);
      else next.add(trackId);
      return next;
    });
  }

  function addItem(type: "track" | "module", id: string, contentTitle: string, parentTitle?: string) {
    setItems((prev) => [
      ...prev,
      {
        contentType: type,
        contentId: id,
        contentTitle,
        parentTitle,
        isRequired: true,
        dueDaysOffset: 30,
      },
    ]);
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  function updateItem(index: number, update: Partial<TemplateItem>) {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...update } : item))
    );
  }

  function moveItem(index: number, direction: "up" | "down") {
    const newItems = [...items];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newItems.length) return;
    [newItems[index], newItems[targetIndex]] = [newItems[targetIndex], newItems[index]];
    setItems(newItems);
  }

  function handleSubmit() {
    if (!title.trim() || !jobTitle.trim() || items.length === 0) return;

    const formData = new FormData();
    formData.set("title", title);
    formData.set("description", description);
    formData.set("jobTitle", jobTitle);
    formData.set("department", department);
    formData.set(
      "items",
      JSON.stringify(
        items.map((item, i) => ({
          contentType: item.contentType,
          contentId: item.contentId,
          isRequired: item.isRequired,
          dueDaysOffset: item.dueDaysOffset,
          sequence: i,
        }))
      )
    );

    startTransition(async () => {
      await saveTemplateWithItems(formData);
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
      {/* Left: Template Info + Content Picker */}
      <div className="lg:col-span-3 space-y-6">
        {/* Template Info */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-bold mb-4 flex items-center gap-2">
            <Info className="w-5 h-5 text-[#004F9F]" />
            ข้อมูลเทมเพลต
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">ชื่อเทมเพลต *</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3 text-sm"
                placeholder="เช่น Marketing Executive Onboarding"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">คำอธิบาย</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3 text-sm resize-none"
                rows={2}
                placeholder="อธิบายเทมเพลตนี้..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ตำแหน่ง *</label>
                <input
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  list="job-title-list"
                  className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3 text-sm"
                  placeholder="เช่น Marketing Executive"
                />
                <datalist id="job-title-list">
                  {jobTitles.map((jt) => (
                    <option key={jt} value={jt} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">แผนก</label>
                <input
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  list="department-list"
                  className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3 text-sm"
                  placeholder="เช่น Marketing"
                />
                <datalist id="department-list">
                  {departments.map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
              </div>
            </div>
          </div>
        </div>

        {/* Content Picker — Modules grouped by Track */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-bold mb-4 flex items-center gap-2">
            <LibraryBig className="w-5 h-5 text-[#004F9F]" />
            เลือกบทเรียน
          </h2>

          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3 text-sm mb-4"
            placeholder="ค้นหาบทเรียน..."
          />

          <div className="max-h-[28rem] overflow-y-auto custom-scrollbar space-y-2">
            {groupedModules.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-6">ไม่พบบทเรียน</p>
            )}
            {groupedModules.map(({ track, modules: trackModules }) => {
              const isExpanded = expandedTracks.has(track.id) || searchQuery.length > 0;
              return (
                <div key={track.id} className="border border-slate-100 rounded-lg overflow-hidden">
                  {/* Track header — click to expand */}
                  <button
                    onClick={() => toggleTrack(track.id)}
                    className="w-full flex items-center gap-3 p-3 bg-slate-50 hover:bg-slate-100 transition-colors"
                  >
                    <RouteIcon className="w-5 h-5 text-[#004F9F] shrink-0" />
                    <div className="flex-1 min-w-0 text-left">
                      <p className="text-sm font-semibold truncate">{track.title}</p>
                      <p className="text-[10px] text-slate-400 uppercase">{track.type}</p>
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium shrink-0">
                      {trackModules.length} บทเรียน
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Modules inside this track */}
                  <div
                    className={`overflow-hidden transition-all duration-200 ${
                      isExpanded ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
                    }`}
                  >
                    <div className="divide-y divide-slate-50">
                      {trackModules.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => addItem("module", m.id, m.title, track.title)}
                          className="w-full text-left flex items-center gap-3 px-4 py-2.5 hover:bg-[#004F9F]/5 transition-colors"
                        >
                          <PlayCircle className="w-4 h-4 text-slate-400 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{m.title}</p>
                            <p className="text-[10px] text-slate-400">
                              {m.duration_minutes} นาที
                            </p>
                          </div>
                          <PlusCircle className="w-5 h-5 text-slate-300 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Selected Items + Submit */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 sticky top-8">
          <h2 className="font-bold mb-4 flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-[#004F9F]" />
            รายการในเทมเพลต ({items.length})
          </h2>

          {items.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <Inbox className="w-8 h-8 mb-2 mx-auto" />
              <p className="text-sm">เลือกเนื้อหาจากด้านซ้าย</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[60vh] overflow-y-auto custom-scrollbar">
              {items.map((item, i) => (
                <div
                  key={`${item.contentType}-${item.contentId}`}
                  className="bg-slate-50 rounded-lg border border-slate-200 p-3"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="bg-[#004F9F] text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{item.contentTitle}</p>
                        <p className="text-[10px] text-slate-400">
                          {item.parentTitle || "Module"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => moveItem(i, "up")}
                        disabled={i === 0}
                        className="p-0.5 text-slate-400 hover:text-[#004F9F] disabled:opacity-30"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => moveItem(i, "down")}
                        disabled={i === items.length - 1}
                        className="p-0.5 text-slate-400 hover:text-[#004F9F] disabled:opacity-30"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => removeItem(i)}
                        className="p-0.5 text-red-400 hover:text-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.isRequired}
                        onChange={(e) => updateItem(i, { isRequired: e.target.checked })}
                        className="rounded border-slate-300 text-[#004F9F] focus:ring-[#004F9F]"
                      />
                      <span className="text-[10px] font-medium text-slate-600">ต้องเรียน</span>
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        value={item.dueDaysOffset}
                        onChange={(e) =>
                          updateItem(i, {
                            dueDaysOffset: Math.max(1, parseInt(e.target.value) || 30),
                          })
                        }
                        className="w-14 rounded border-slate-200 bg-white p-1 text-xs text-center"
                        min={1}
                      />
                      <span className="text-[10px] text-slate-400">วัน</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={isPending || !title.trim() || !jobTitle.trim() || items.length === 0}
            className="mt-6 w-full bg-[#004F9F] hover:bg-[#004F9F]/90 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-60"
          >
            {isPending ? (
              <>
                <div className="loader !w-5 !h-5 !border-2" />
                กำลังบันทึก...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                บันทึกเทมเพลต
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
