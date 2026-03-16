import { AlertTriangle, Clock, CheckCircle } from "lucide-react";

interface DeadlineBadgeProps {
  dueDate: string | null;
  status?: string;
}

export function DeadlineBadge({ dueDate, status }: DeadlineBadgeProps) {
  if (!dueDate || status === "completed") return null;

  const now = new Date();
  const due = new Date(dueDate);
  const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded-full">
        <AlertTriangle className="w-3 h-3" />
        เกินกำหนด {Math.abs(diffDays)} วัน
      </span>
    );
  }

  if (diffDays <= 3) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
        <Clock className="w-3 h-3" />
        เหลือ {diffDays} วัน
      </span>
    );
  }

  if (diffDays <= 7) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
        <Clock className="w-3 h-3" />
        เหลือ {diffDays} วัน
      </span>
    );
  }

  return null;
}
