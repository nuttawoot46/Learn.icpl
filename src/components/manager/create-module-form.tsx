import { createModule } from "@/lib/actions/modules";
import { useState, useActionState } from "react";
import { FileText, Play, Link2, Upload, LayoutGrid, ExternalLink, Code2, CheckCircle, FileQuestion, ToggleLeft, ToggleRight, Paperclip, Plus, Trash2 } from "lucide-react";
import { QuizBuilder } from "@/components/quiz/quiz-builder";

interface QuizQuestion {
  questionText: string;
  questionType: "multiple_choice" | "true_false";
  explanation: string;
  points: number;
  options: { text: string; isCorrect: boolean }[];
}

interface ResourceItem {
  title: string;
  fileUrl: string;
  fileType: string;
}

const FILE_TYPE_OPTIONS = [
  { value: "pdf", label: "PDF" },
  { value: "docx", label: "Word (DOCX)" },
  { value: "xlsx", label: "Excel (XLSX)" },
  { value: "pptx", label: "PowerPoint (PPTX)" },
  { value: "image", label: "รูปภาพ" },
  { value: "other", label: "อื่นๆ" },
];

function guessFileType(url: string): string {
  const lower = url.toLowerCase();
  if (lower.endsWith(".pdf")) return "pdf";
  if (lower.endsWith(".docx") || lower.endsWith(".doc")) return "docx";
  if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) return "xlsx";
  if (lower.endsWith(".pptx") || lower.endsWith(".ppt")) return "pptx";
  if (/\.(png|jpg|jpeg|gif|webp|svg)$/.test(lower)) return "image";
  return "other";
}

function getEmbedUrl(url: string): string | null {
  if (!url) return null;
  // YouTube
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  // Loom
  const loomMatch = url.match(/loom\.com\/share\/([a-zA-Z0-9]+)/);
  if (loomMatch) return `https://www.loom.com/embed/${loomMatch[1]}`;
  // SharePoint / MS Stream
  if (url.includes("sharepoint.com") && url.includes("embed.aspx")) return url;
  if (url.includes("web.microsoftstream.com/embed")) return url;
  return null;
}

/** Extract src from pasted <iframe> HTML */
function extractIframeSrc(html: string): string | null {
  const match = html.match(/src=["']([^"']+)["']/);
  return match ? match[1] : null;
}

type VideoInputMode = "url" | "embed" | "upload";

interface Track {
  id: string;
  title: string;
  description?: string;
}

export function CreateModuleForm({ tracks }: { tracks: Track[] }) {
  const [videoUrl, setVideoUrl] = useState("");
  const [embedCode, setEmbedCode] = useState("");
  const [videoMode, setVideoMode] = useState<VideoInputMode>("url");
  const embedUrl = getEmbedUrl(videoUrl);
  const extractedSrc = extractIframeSrc(embedCode);
  // The final URL to submit: either from URL input or extracted from embed code
  const finalVideoUrl = videoMode === "embed" ? (extractedSrc || "") : videoUrl;

  // Resources state
  const [resources, setResources] = useState<ResourceItem[]>([]);

  const addResource = () => {
    setResources((prev) => [...prev, { title: "", fileUrl: "", fileType: "pdf" }]);
  };
  const updateResource = (index: number, field: keyof ResourceItem, value: string) => {
    setResources((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      if (field === "fileUrl" && value) {
        next[index].fileType = guessFileType(value);
      }
      return next;
    });
  };
  const removeResource = (index: number) => {
    setResources((prev) => prev.filter((_, i) => i !== index));
  };

  // Quiz state
  const [quizEnabled, setQuizEnabled] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizPassScore, setQuizPassScore] = useState(70);
  const [quizMaxAttempts, setQuizMaxAttempts] = useState(3);

  const [, formAction, isPending] = useActionState(
    async (_prev: unknown, formData: FormData) => {
      // Append resources as JSON
      const validResources = resources.filter((r) => r.title && r.fileUrl);
      if (validResources.length > 0) {
        formData.set("resourcesData", JSON.stringify(validResources));
      }
      // Append quiz data as JSON if enabled
      if (quizEnabled && quizQuestions.length > 0) {
        formData.set("quizData", JSON.stringify({
          passScorePercentage: quizPassScore,
          maxAttempts: quizMaxAttempts,
          questions: quizQuestions,
        }));
      }
      await createModule(formData);
    },
    null
  );

  return (
    <form action={formAction}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Primary Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Module Info Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#004F9F]" />
              ข้อมูลทั่วไป
            </h3>
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">ชื่อบทเรียน</label>
                <input
                  name="title"
                  required
                  className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] transition-all p-3"
                  placeholder="เช่น โปรโตคอลความปลอดภัยและการปฏิบัติตามกฎระเบียบประจำปี"
                  type="text"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">รายละเอียด</label>
                <textarea
                  name="description"
                  required
                  className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] transition-all p-3"
                  placeholder="ระบุรายละเอียดเกี่ยวกับสิ่งที่ผู้เรียนจะได้รับ..."
                  rows={6}
                />
              </div>
            </div>
          </div>

          {/* Media Content Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Play className="w-5 h-5 text-[#004F9F]" />
              เนื้อหาฝึกอบรมวิดีโอ
            </h3>

            {/* Hidden input sends final resolved URL */}
            <input type="hidden" name="videoUrl" value={finalVideoUrl} />

            {/* Mode Tabs */}
            <div className="flex gap-1 p-1 bg-slate-100 rounded-lg mb-6">
              {([
                { mode: "url" as const, icon: <Link2 className="w-4 h-4" />, label: "ลิงก์ URL" },
                { mode: "embed" as const, icon: <Code2 className="w-4 h-4" />, label: "Embed Code" },
                { mode: "upload" as const, icon: <Upload className="w-4 h-4" />, label: "อัปโหลด" },
              ]).map((tab) => (
                <button
                  key={tab.mode}
                  type="button"
                  onClick={() => setVideoMode(tab.mode)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-semibold transition-all ${
                    videoMode === tab.mode
                      ? "bg-white text-[#004F9F] shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            {/* URL Mode */}
            {videoMode === "url" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">ลิงก์วิดีโอ (YouTube, Vimeo, Loom หรือ URL ตรง)</label>
                  <div className="relative">
                    <Link2 className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] transition-all pl-10 p-3"
                      placeholder="https://www.youtube.com/watch?v=... หรือ https://vimeo.com/..."
                      type="url"
                    />
                  </div>
                  {videoUrl && !embedUrl && (
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <ExternalLink className="w-3.5 h-3.5" />
                      ลิงก์นี้จะแสดงเป็นวิดีโอโดยตรง (ไม่ใช่ embed)
                    </p>
                  )}
                </div>
                {embedUrl && (
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">ตัวอย่าง</label>
                    <div className="aspect-video rounded-xl overflow-hidden border border-slate-200 bg-black">
                      <iframe
                        src={embedUrl}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title="ตัวอย่างวิดีโอ"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Embed Code Mode */}
            {videoMode === "embed" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">
                    วาง Embed Code (iframe) จาก SharePoint, MS Stream หรือแหล่งอื่น
                  </label>
                  <textarea
                    value={embedCode}
                    onChange={(e) => setEmbedCode(e.target.value)}
                    className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] transition-all p-3 font-mono text-xs"
                    placeholder='<iframe src="https://..." width="640" height="360" ...></iframe>'
                    rows={4}
                  />
                  <p className="text-xs text-slate-500">
                    คัดลอก embed code จาก SharePoint → แชร์ → Embed แล้ววางที่นี่
                  </p>
                </div>
                {extractedSrc ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      <span className="font-medium">ตรวจพบ iframe src สำเร็จ</span>
                    </div>
                    <div className="aspect-video rounded-xl overflow-hidden border border-slate-200 bg-black">
                      <iframe
                        src={extractedSrc}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                        allowFullScreen
                        title="ตัวอย่างวิดีโอ"
                      />
                    </div>
                  </div>
                ) : embedCode.trim() ? (
                  <p className="text-xs text-amber-600 flex items-center gap-1">
                    <ExternalLink className="w-3.5 h-3.5" />
                    ไม่พบ src ใน embed code กรุณาตรวจสอบว่าเป็น iframe tag ที่ถูกต้อง
                  </p>
                ) : null}
              </div>
            )}

            {/* Upload Mode */}
            {videoMode === "upload" && (
              <div className="relative flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 hover:border-[#004F9F]/50 transition-colors cursor-pointer group">
                <div className="bg-white p-3 rounded-full shadow-sm mb-3 group-hover:scale-110 transition-transform">
                  <Upload className="w-8 h-8 text-[#004F9F]" />
                </div>
                <p className="font-semibold text-slate-900">คลิกเพื่ออัปโหลดวิดีโอ</p>
                <p className="text-sm text-slate-500">MP4, WEBM หรือ MOV (สูงสุด 500MB)</p>
                <input className="absolute inset-0 opacity-0 cursor-pointer" type="file" accept="video/*" />
              </div>
            )}
          </div>

          {/* Attachments Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Paperclip className="w-5 h-5 text-[#004F9F]" />
                เอกสารแนบ
              </h3>
              <button
                type="button"
                onClick={addResource}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-[#004F9F] bg-[#004F9F]/10 rounded-lg hover:bg-[#004F9F]/20 transition-colors"
              >
                <Plus className="w-4 h-4" />
                เพิ่มเอกสาร
              </button>
            </div>
            {resources.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-xl">
                <Paperclip className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-400">ยังไม่มีเอกสารแนบ</p>
                <p className="text-xs text-slate-400 mt-1">เพิ่มไฟล์ PDF, Word, Excel หรือลิงก์เอกสารภายนอก</p>
              </div>
            ) : (
              <div className="space-y-3">
                {resources.map((res, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 rounded-lg border border-slate-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        เอกสาร #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeResource(idx)}
                        className="text-red-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">ชื่อเอกสาร</label>
                        <input
                          type="text"
                          value={res.title}
                          onChange={(e) => updateResource(idx, "title", e.target.value)}
                          className="w-full rounded-lg border-slate-200 bg-white focus:border-[#004F9F] focus:ring-[#004F9F] p-2.5 text-sm"
                          placeholder="เช่น คู่มือการใช้งาน"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">ประเภทไฟล์</label>
                        <select
                          value={res.fileType}
                          onChange={(e) => updateResource(idx, "fileType", e.target.value)}
                          className="w-full rounded-lg border-slate-200 bg-white focus:border-[#004F9F] focus:ring-[#004F9F] p-2.5 text-sm"
                        >
                          {FILE_TYPE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">ลิงก์ไฟล์</label>
                      <div className="relative">
                        <Link2 className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="url"
                          value={res.fileUrl}
                          onChange={(e) => updateResource(idx, "fileUrl", e.target.value)}
                          className="w-full rounded-lg border-slate-200 bg-white focus:border-[#004F9F] focus:ring-[#004F9F] pl-9 p-2.5 text-sm"
                          placeholder="https://drive.google.com/... หรือ URL ไฟล์"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quiz Section Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <FileQuestion className="w-5 h-5 text-[#004F9F]" />
                แบบทดสอบ
              </h3>
              <button
                type="button"
                onClick={() => setQuizEnabled(!quizEnabled)}
                className="flex items-center gap-2 text-sm font-medium transition-colors"
              >
                {quizEnabled ? (
                  <ToggleRight className="w-8 h-8 text-[#004F9F]" />
                ) : (
                  <ToggleLeft className="w-8 h-8 text-slate-300" />
                )}
              </button>
            </div>
            <p className="text-sm text-slate-500 mb-5">
              เพิ่มแบบทดสอบให้ผู้เรียนทำหลังจบบทเรียน
            </p>

            {quizEnabled && (
              <div className="space-y-5">
                {/* Quiz Settings */}
                <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg border border-slate-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      คะแนนผ่าน (%)
                    </label>
                    <input
                      type="number"
                      value={quizPassScore}
                      onChange={(e) => setQuizPassScore(Math.min(100, Math.max(1, parseInt(e.target.value) || 70)))}
                      className="w-full rounded-lg border-slate-200 bg-white focus:border-[#004F9F] focus:ring-[#004F9F] p-2.5 text-sm"
                      min={1}
                      max={100}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      จำนวนครั้งที่สอบได้
                    </label>
                    <input
                      type="number"
                      value={quizMaxAttempts}
                      onChange={(e) => setQuizMaxAttempts(Math.max(1, parseInt(e.target.value) || 3))}
                      className="w-full rounded-lg border-slate-200 bg-white focus:border-[#004F9F] focus:ring-[#004F9F] p-2.5 text-sm"
                      min={1}
                    />
                  </div>
                </div>

                {/* Quiz Builder */}
                <QuizBuilder value={quizQuestions} onChange={setQuizQuestions} />
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Settings */}
        <div className="space-y-6">
          {/* Training Track Selection */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <LayoutGrid className="w-5 h-5 text-[#004F9F]" />
              หลักสูตรฝึกอบรม
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {tracks.map((track) => (
                <label
                  key={track.id}
                  className="relative flex items-center p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors has-[:checked]:border-[#004F9F] has-[:checked]:bg-[#004F9F]/5"
                >
                  <input
                    className="w-4 h-4 text-[#004F9F] focus:ring-[#004F9F]"
                    name="trackId"
                    type="radio"
                    value={track.id}
                    required
                  />
                  <div className="ml-3">
                    <span className="block text-sm font-bold">{track.title}</span>
                    {track.description && (
                      <span className="text-xs text-slate-500 line-clamp-1">
                        {track.description}
                      </span>
                    )}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Publish Status */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5 text-[#004F9F]" />
              สถานะ
            </h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors has-[:checked]:border-[#004F9F] has-[:checked]:bg-[#004F9F]/5">
                <input
                  className="w-4 h-4 text-[#004F9F] focus:ring-[#004F9F]"
                  name="status"
                  type="radio"
                  value="draft"
                  defaultChecked
                />
                <div>
                  <span className="block text-sm font-bold">แบบร่าง</span>
                  <span className="text-xs text-slate-500">ยังไม่แสดงให้พนักงานเห็น</span>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors has-[:checked]:border-[#004F9F] has-[:checked]:bg-[#004F9F]/5">
                <input
                  className="w-4 h-4 text-[#004F9F] focus:ring-[#004F9F]"
                  name="status"
                  type="radio"
                  value="published"
                />
                <div>
                  <span className="block text-sm font-bold">เผยแพร่แล้ว</span>
                  <span className="text-xs text-slate-500">แสดงในหลักสูตรฝึกอบรม</span>
                </div>
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3">
            <button
              type="submit"
              disabled={isPending}
              className="w-full px-6 py-3 rounded-lg bg-[#004F9F] text-white font-bold text-sm hover:bg-[#004F9F]/90 shadow-lg shadow-[#004F9F]/20 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {isPending ? (
                <>
                  <div className="loader !w-5 !h-5 !border-2" />
                  กำลังเผยแพร่...
                </>
              ) : (
                <>
                  <Upload className="w-[18px] h-[18px]" />
                  เผยแพร่บทเรียน
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
