import { useState, useRef, useTransition } from "react";
import { uploadEvidence } from "@/lib/actions/evidence";
import { CloudUpload, FileText, Upload, CheckCircle } from "lucide-react";

export function FileUpload({ assignmentId }: { assignmentId: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFile(f: File) {
    if (f.size > 10 * 1024 * 1024) {
      alert("ไฟล์ต้องมีขนาดไม่เกิน 10 MB");
      return;
    }
    setFile(f);
    setSuccess(false);

    if (f.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(f);
    } else {
      setPreview(null);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }

  function handleSubmit() {
    if (!file) return;
    const formData = new FormData();
    formData.set("assignmentId", assignmentId);
    formData.set("file", file);
    formData.set("description", description);

    startTransition(async () => {
      await uploadEvidence(formData);
      setFile(null);
      setPreview(null);
      setDescription("");
      setSuccess(true);
    });
  }

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
          isDragging
            ? "border-[#004F9F] bg-[#004F9F]/5"
            : "border-slate-200 hover:border-[#004F9F]/50 hover:bg-slate-50"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept="image/*,application/pdf"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
        />
        <CloudUpload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
        <p className="text-sm font-medium text-slate-600">
          ลากไฟล์มาวาง หรือคลิกเพื่อเลือกไฟล์
        </p>
        <p className="text-xs text-slate-400 mt-1">รองรับ JPG, PNG, PDF (สูงสุด 10 MB)</p>
      </div>

      {/* Preview */}
      {file && (
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
          <div className="flex items-start gap-3">
            {preview ? (
              <img
                src={preview}
                alt="preview"
                className="w-20 h-20 rounded-lg object-cover border border-slate-200"
              />
            ) : (
              <div className="w-20 h-20 rounded-lg bg-red-50 flex items-center justify-center border border-red-100">
                <FileText className="w-6 h-6 text-red-500" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{file.name}</p>
              <p className="text-xs text-slate-400">
                {(file.size / 1024).toFixed(0)} KB
              </p>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setFile(null);
                  setPreview(null);
                }}
                className="text-xs text-red-500 hover:underline mt-1"
              >
                ลบไฟล์
              </button>
            </div>
          </div>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="คำอธิบาย (ไม่บังคับ)"
            className="w-full mt-3 rounded-lg border-slate-200 bg-white focus:border-[#004F9F] focus:ring-[#004F9F] p-3 text-sm resize-none"
            rows={2}
          />

          <button
            onClick={handleSubmit}
            disabled={isPending}
            className="mt-3 w-full bg-[#004F9F] hover:bg-[#004F9F]/90 text-white font-bold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-60"
          >
            {isPending ? (
              <>
                <div className="loader !w-4 !h-4 !border-2" />
                กำลังอัปโหลด...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                ส่งหลักฐาน
              </>
            )}
          </button>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-emerald-600" />
          <p className="text-sm text-emerald-700 font-medium">ส่งหลักฐานเรียบร้อยแล้ว รอการตรวจสอบ</p>
        </div>
      )}
    </div>
  );
}
