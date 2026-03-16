import { useState, useRef, useEffect, useTransition, useCallback } from "react";
import { Link } from "react-router";
import { MoreVertical, Eye, Pencil, ToggleLeft, ToggleRight, Trash2 } from "lucide-react";
import { toggleModuleStatus, deleteModule } from "@/lib/actions/modules";

interface ModuleActionMenuProps {
  moduleId: string;
  isPublished: boolean;
}

export function ModuleActionMenu({ moduleId, isPublished }: ModuleActionMenuProps) {
  const [open, setOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [dropUp, setDropUp] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  // Determine if dropdown should open upward
  const checkPosition = useCallback(() => {
    if (btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setDropUp(spaceBelow < 200);
    }
  }, []);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
        setConfirmDelete(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [open]);

  return (
    <div className="relative" ref={menuRef}>
      <button
        ref={btnRef}
        onClick={() => {
          checkPosition();
          setOpen(!open);
          setConfirmDelete(false);
        }}
        className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
        title="ตัวเลือกเพิ่มเติม"
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      {open && (
        <div
          className={`absolute right-0 w-48 bg-white rounded-lg border border-slate-200 shadow-lg z-50 py-1 ${
            dropUp ? "bottom-full mb-1" : "top-full mt-1"
          }`}
        >
          {/* View */}
          <Link
            to={`/modules/${moduleId}`}
            className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
            onClick={() => setOpen(false)}
          >
            <Eye className="w-4 h-4 text-slate-400" />
            ดูบทเรียน
          </Link>

          {/* Edit */}
          <Link
            to={`/manager/modules/${moduleId}/edit`}
            className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
            onClick={() => setOpen(false)}
          >
            <Pencil className="w-4 h-4 text-slate-400" />
            แก้ไขบทเรียน
          </Link>

          {/* Toggle Status */}
          <button
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                await toggleModuleStatus(moduleId);
                setOpen(false);
              })
            }
            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            {isPublished ? (
              <>
                <ToggleLeft className="w-4 h-4 text-amber-500" />
                เปลี่ยนเป็นแบบร่าง
              </>
            ) : (
              <>
                <ToggleRight className="w-4 h-4 text-emerald-500" />
                เผยแพร่
              </>
            )}
          </button>

          {/* Delete */}
          <div className="border-t border-slate-100 mt-1 pt-1">
            {confirmDelete ? (
              <div className="px-3 py-2 space-y-2">
                <p className="text-xs text-red-600 font-medium">ยืนยันลบบทเรียนนี้?</p>
                <div className="flex gap-2">
                  <button
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        await deleteModule(moduleId);
                        setOpen(false);
                        setConfirmDelete(false);
                      })
                    }
                    className="flex-1 text-xs font-bold text-white bg-red-500 hover:bg-red-600 rounded-md py-1.5 transition-colors disabled:opacity-50"
                  >
                    ลบ
                  </button>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="flex-1 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md py-1.5 transition-colors"
                  >
                    ยกเลิก
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setConfirmDelete(true)}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                ลบบทเรียน
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
