import { Link } from "react-router";
import { AlertTriangle, ArrowRight } from "lucide-react";

export function OverdueBanner({ overdueCount }: { overdueCount: number }) {
  if (overdueCount === 0) return null;

  return (
    <div className="bg-gradient-to-r from-red-500 to-amber-500 rounded-xl p-4 mb-6 flex items-center justify-between text-white shadow-lg">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div>
          <p className="font-bold text-sm">
            คุณมี {overdueCount} รายการที่เกินกำหนดส่ง
          </p>
          <p className="text-xs text-white/80">กรุณาดำเนินการโดยเร็ว</p>
        </div>
      </div>
      <Link
        to="/journey"
        className="bg-white/20 hover:bg-white/30 font-bold py-2 px-4 rounded-lg text-sm transition-colors flex items-center gap-1"
      >
        ดูรายการ
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
