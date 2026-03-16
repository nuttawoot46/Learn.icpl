import { createOjtBooking } from "@/lib/actions/bookings";
import { useState, useTransition } from "react";
import { UserX, Calendar } from "lucide-react";

interface Manager {
  id: string;
  first_name: string;
  last_name: string;
}

interface Module {
  id: string;
  title: string;
}

export function BookingForm({
  manager,
  modules,
}: {
  manager: Manager | null;
  modules: Module[];
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [selectedModule, setSelectedModule] = useState("");
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manager || !title || !preferredDate) return;
    setSuccess(false);

    startTransition(async () => {
      await createOjtBooking({
        managerId: manager.id,
        moduleId: selectedModule || undefined,
        title,
        description,
        preferredDate,
      });
      setSuccess(true);
      setTitle("");
      setDescription("");
      setPreferredDate("");
      setSelectedModule("");
    });
  };

  if (!manager) {
    return (
      <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm text-center">
        <UserX className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <h3 className="font-bold text-slate-900 mb-1">ยังไม่มีหัวหน้าที่กำหนด</h3>
        <p className="text-sm text-slate-500">
          คุณต้องมีหัวหน้าที่กำหนดในโปรไฟล์เพื่อจองเซสชัน OJT กรุณาติดต่อฝ่าย HR
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-[#004F9F]" />
          จองเซสชัน OJT
        </h3>

        <div className="space-y-5">
          {/* Manager info */}
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
            <div className="size-10 rounded-full bg-[#004F9F]/10 flex items-center justify-center">
              <span className="text-[#004F9F] font-bold text-sm">
                {manager.first_name[0]}{manager.last_name[0]}
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold">
                {manager.first_name} {manager.last_name}
              </p>
              <p className="text-xs text-slate-500">หัวหน้าของคุณ</p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">ชื่อเซสชัน</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="เช่น การฝึกอบรมระบบเครื่องมือ"
              className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
            />
          </div>

          {modules.length > 0 && (
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">บทเรียนที่เกี่ยวข้อง (ไม่บังคับ)</label>
              <select
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
                className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
              >
                <option value="">เลือกบทเรียน...</option>
                {modules.map((mod) => (
                  <option key={mod.id} value={mod.id}>{mod.title}</option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">วันและเวลาที่ต้องการ</label>
            <input
              type="datetime-local"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              required
              className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">รายละเอียด / บันทึก</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="หัวข้อหรือคำถามที่ต้องการหารือ..."
              className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending || !title || !preferredDate}
        className="w-full py-3 bg-[#004F9F] hover:bg-[#004F9F]/90 text-white font-bold rounded-lg shadow-lg shadow-[#004F9F]/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isPending ? (
          <>
            <div className="loader !w-5 !h-5 !border-2" />
            กำลังจอง...
          </>
        ) : (
          <>
            <Calendar className="w-5 h-5" />
            ส่งคำขอจอง
          </>
        )}
      </button>

      {success && (
        <p className="text-center text-sm text-emerald-600 font-medium">
          ส่งคำขอจองสำเร็จ! หัวหน้าของคุณจะยืนยันในเร็วๆ นี้
        </p>
      )}
    </form>
  );
}
