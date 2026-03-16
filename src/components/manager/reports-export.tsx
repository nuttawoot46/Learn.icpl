import { FileText, Download } from "lucide-react";

interface EmployeeStat {
  first_name: string;
  last_name: string;
  job_title: string | null;
  department: string | null;
  avgProgress: number;
  completedModules: number;
  totalModules: number;
}

export function ReportsExport({ employeeStats }: { employeeStats: EmployeeStat[] }) {
  const exportCSV = () => {
    const headers = ["ชื่อ-นามสกุล", "ตำแหน่ง", "แผนก", "ความคืบหน้า(%)", "เสร็จสิ้น", "ทั้งหมด"];
    const rows = employeeStats.map((e) => [
      `${e.first_name} ${e.last_name}`,
      e.job_title || "-",
      e.department || "-",
      e.avgProgress.toString(),
      e.completedModules.toString(),
      e.totalModules.toString(),
    ]);

    const bom = "\uFEFF";
    const csv = bom + [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `รายงานทีม_${new Date().toLocaleDateString("th")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={exportCSV}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-50 transition-colors shadow-sm"
      >
        <Download className="w-5 h-5" />
        CSV
      </button>
    </div>
  );
}
