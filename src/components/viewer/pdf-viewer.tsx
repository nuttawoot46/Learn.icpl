import { FileText, Download } from "lucide-react";

export function PdfViewer({ url, title }: { url: string; title?: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      {title && (
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-red-500" />
            <span className="text-sm font-semibold">{title}</span>
          </div>
          <a
            href={url}
            download
            className="text-xs text-[#004F9F] hover:underline flex items-center gap-1"
          >
            <Download className="w-4 h-4" />
            ดาวน์โหลด
          </a>
        </div>
      )}
      <object
        data={url}
        type="application/pdf"
        className="w-full h-[70vh]"
      >
        <div className="p-8 text-center">
          <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500 mb-3">ไม่สามารถแสดง PDF ได้ในเบราว์เซอร์นี้</p>
          <a
            href={url}
            download
            className="inline-flex items-center gap-2 bg-[#004F9F] text-white font-bold py-2 px-4 rounded-lg text-sm hover:bg-[#004F9F]/90 transition-all"
          >
            <Download className="w-5 h-5" />
            ดาวน์โหลด PDF
          </a>
        </div>
      </object>
    </div>
  );
}
