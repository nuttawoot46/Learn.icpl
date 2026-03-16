import { createTrack, deleteTrack, deleteModule, toggleModuleStatus } from "@/lib/actions/admin";
import { useState, useTransition } from "react";
import { X, Plus, PlusCircle, Library, BookOpen, Video, MousePointerClick } from "lucide-react";

interface Track {
  id: string;
  title: string;
  description: string | null;
  type: string;
  icon: string | null;
  modules: Module[];
}

interface Module {
  id: string;
  title: string;
  type: string;
  status: string;
  duration_minutes: number;
  sequence: number;
}

export function ContentManager({ tracks }: { tracks: Track[] }) {
  const [showCreateTrack, setShowCreateTrack] = useState(false);

  return (
    <div className="space-y-8">
      {/* Create Track Button */}
      <div className="flex justify-end">
        <button
          onClick={() => setShowCreateTrack(!showCreateTrack)}
          className="flex items-center gap-2 px-4 py-2 bg-[#004F9F] text-white rounded-lg text-sm font-semibold hover:bg-[#004F9F]/90 transition-colors"
        >
          {showCreateTrack ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showCreateTrack ? "ยกเลิก" : "สร้างหลักสูตรใหม่"}
        </button>
      </div>

      {showCreateTrack && <CreateTrackForm onDone={() => setShowCreateTrack(false)} />}

      {/* Tracks */}
      {tracks.map((track) => (
        <TrackCard key={track.id} track={track} />
      ))}

      {tracks.length === 0 && (
        <div className="text-center py-12">
          <Library className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">ยังไม่มีหลักสูตร สร้างหลักสูตรแรกเพื่อเริ่มต้น</p>
        </div>
      )}
    </div>
  );
}

function CreateTrackForm({ onDone }: { onDone: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("optional");
  const [icon, setIcon] = useState("menu_book");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      await createTrack({ title, description, type, icon });
      onDone();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
        <PlusCircle className="w-5 h-5 text-[#004F9F]" />
        สร้างหลักสูตรใหม่
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">ชื่อ</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="ชื่อหลักสูตร"
            className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">ประเภท</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
          >
            <option value="required">บังคับ</option>
            <option value="optional">ไม่บังคับ</option>
            <option value="departmental">ตามแผนก</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">ชื่อไอคอน</label>
          <input
            type="text"
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            placeholder="e.g., gavel, groups, business_center"
            className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">รายละเอียด</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="คำอธิบายสั้น"
            className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
          />
        </div>
      </div>
      <div className="mt-4">
        <button
          type="submit"
          disabled={isPending || !title}
          className="px-6 py-2.5 bg-[#004F9F] hover:bg-[#004F9F]/90 text-white font-bold rounded-lg text-sm transition-all flex items-center gap-2 disabled:opacity-50"
        >
          {isPending ? "กำลังสร้าง..." : "สร้างหลักสูตร"}
        </button>
      </div>
    </form>
  );
}

function TrackCard({ track }: { track: Track }) {
  const [isPending, startTransition] = useTransition();
  const typeColors: Record<string, string> = {
    required: "bg-red-100 text-red-700",
    optional: "bg-amber-100 text-amber-700",
    departmental: "bg-blue-100 text-blue-700",
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Track Header */}
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#004F9F]/10 rounded-lg">
            <BookOpen className="w-5 h-5 text-[#004F9F]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900">{track.title}</h3>
              <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase ${typeColors[track.type] || "bg-slate-100 text-slate-500"}`}>
                {track.type}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{track.description}</p>
          </div>
        </div>
        <button
          disabled={isPending}
          onClick={() => {
            if (confirm(`ลบหลักสูตร "${track.title}" และบทเรียนทั้งหมดหรือไม่?`)) {
              startTransition(async () => {
                await deleteTrack(track.id);
              });
            }
          }}
          className="text-red-500 text-xs font-bold px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 transition-colors disabled:opacity-50"
        >
          ลบหลักสูตร
        </button>
      </div>

      {/* Modules Table */}
      {track.modules.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">#</th>
                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">บทเรียน</th>
                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">ประเภท</th>
                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">ระยะเวลา</th>
                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">สถานะ</th>
                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {track.modules.map((mod) => (
                <ModuleRow key={mod.id} module={mod} />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-6 text-center text-sm text-slate-400">
          ยังไม่มีบทเรียนในหลักสูตรนี้
        </div>
      )}
    </div>
  );
}

function ModuleRow({ module: mod }: { module: Module }) {
  const [isPending, startTransition] = useTransition();

  return (
    <tr className="hover:bg-slate-50 transition-colors">
      <td className="px-6 py-3 whitespace-nowrap text-sm text-slate-400">{mod.sequence}</td>
      <td className="px-6 py-3 whitespace-nowrap text-sm font-semibold text-slate-900">{mod.title}</td>
      <td className="px-6 py-3 whitespace-nowrap">
        <span className="flex items-center gap-1 text-xs text-slate-500">
          {mod.type === "video" ? <Video className="w-3.5 h-3.5" /> : <MousePointerClick className="w-3.5 h-3.5" />}
          {mod.type}
        </span>
      </td>
      <td className="px-6 py-3 whitespace-nowrap text-sm text-slate-500">{mod.duration_minutes} min</td>
      <td className="px-6 py-3 whitespace-nowrap">
        <span
          className={`px-2 py-1 text-[10px] font-bold rounded uppercase ${
            mod.status === "published" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
          }`}
        >
          {mod.status}
        </span>
      </td>
      <td className="px-6 py-3 whitespace-nowrap text-right">
        <div className="flex justify-end gap-2">
          <button
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                await toggleModuleStatus(mod.id, mod.status);
              })
            }
            className="text-[#004F9F] text-xs font-bold px-2 py-1 rounded border border-[#004F9F]/20 hover:bg-[#004F9F]/10 transition-colors disabled:opacity-50"
          >
            {mod.status === "published" ? "ยกเลิกเผยแพร่" : "เผยแพร่"}
          </button>
          <button
            disabled={isPending}
            onClick={() => {
              if (confirm(`ลบบทเรียน "${mod.title}" หรือไม่?`)) {
                startTransition(async () => {
                  await deleteModule(mod.id);
                });
              }
            }}
            className="text-red-500 text-xs font-bold px-2 py-1 rounded border border-red-200 hover:bg-red-50 transition-colors disabled:opacity-50"
          >
            ลบ
          </button>
        </div>
      </td>
    </tr>
  );
}
