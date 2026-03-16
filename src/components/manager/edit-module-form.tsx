import { updateModule } from "@/lib/actions/modules";
import { useState, useActionState } from "react";
import { FileText, Play, Link2, Upload, LayoutGrid, ExternalLink, Code2, CheckCircle } from "lucide-react";

function getEmbedUrl(url: string): string | null {
  if (!url) return null;
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  const loomMatch = url.match(/loom\.com\/share\/([a-zA-Z0-9]+)/);
  if (loomMatch) return `https://www.loom.com/embed/${loomMatch[1]}`;
  if (url.includes("sharepoint.com") && url.includes("embed.aspx")) return url;
  if (url.includes("web.microsoftstream.com/embed")) return url;
  return null;
}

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

interface ModuleData {
  id: string;
  title: string;
  description: string;
  video_url: string | null;
  track_id: string;
  status: string;
}

export function EditModuleForm({ module, tracks }: { module: ModuleData; tracks: Track[] }) {
  const [videoUrl, setVideoUrl] = useState(module.video_url || "");
  const [embedCode, setEmbedCode] = useState("");
  const [videoMode, setVideoMode] = useState<VideoInputMode>("url");
  const embedUrl = getEmbedUrl(videoUrl);
  const extractedSrc = extractIframeSrc(embedCode);
  const finalVideoUrl = videoMode === "embed" ? (extractedSrc || "") : videoUrl;

  const [, formAction, isPending] = useActionState(
    async (_prev: unknown, formData: FormData) => {
      await updateModule(module.id, formData);
    },
    null
  );

  return (
    <form action={formAction}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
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
                  defaultValue={module.title}
                  className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] transition-all p-3"
                  type="text"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">รายละเอียด</label>
                <textarea
                  name="description"
                  required
                  defaultValue={module.description}
                  className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] transition-all p-3"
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
            <input type="hidden" name="videoUrl" value={finalVideoUrl} />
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

            {videoMode === "url" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">ลิงก์วิดีโอ</label>
                  <div className="relative">
                    <Link2 className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] transition-all pl-10 p-3"
                      placeholder="https://www.youtube.com/watch?v=..."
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
                      <iframe src={embedUrl} className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen title="ตัวอย่างวิดีโอ" />
                    </div>
                  </div>
                )}
              </div>
            )}

            {videoMode === "embed" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">วาง Embed Code (iframe)</label>
                  <textarea
                    value={embedCode}
                    onChange={(e) => setEmbedCode(e.target.value)}
                    className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] transition-all p-3 font-mono text-xs"
                    placeholder='<iframe src="https://..." ...></iframe>'
                    rows={4}
                  />
                </div>
                {extractedSrc && (
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <CheckCircle className="w-4 h-4" />
                    <span className="font-medium">ตรวจพบ iframe src สำเร็จ</span>
                  </div>
                )}
              </div>
            )}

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
        </div>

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
                    defaultChecked={track.id === module.track_id}
                    required
                  />
                  <div className="ml-3">
                    <span className="block text-sm font-bold">{track.title}</span>
                    {track.description && (
                      <span className="text-xs text-slate-500 line-clamp-1">{track.description}</span>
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
                <input className="w-4 h-4 text-[#004F9F] focus:ring-[#004F9F]" name="status" type="radio" value="draft" defaultChecked={module.status === "draft"} />
                <div>
                  <span className="block text-sm font-bold">แบบร่าง</span>
                  <span className="text-xs text-slate-500">ยังไม่แสดงให้พนักงานเห็น</span>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors has-[:checked]:border-[#004F9F] has-[:checked]:bg-[#004F9F]/5">
                <input className="w-4 h-4 text-[#004F9F] focus:ring-[#004F9F]" name="status" type="radio" value="published" defaultChecked={module.status === "published"} />
                <div>
                  <span className="block text-sm font-bold">เผยแพร่แล้ว</span>
                  <span className="text-xs text-slate-500">แสดงในหลักสูตรฝึกอบรม</span>
                </div>
              </label>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="submit"
              disabled={isPending}
              className="w-full px-6 py-3 rounded-lg bg-[#004F9F] text-white font-bold text-sm hover:bg-[#004F9F]/90 shadow-lg shadow-[#004F9F]/20 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {isPending ? (
                <>
                  <div className="loader !w-5 !h-5 !border-2" />
                  กำลังบันทึก...
                </>
              ) : (
                "บันทึกการแก้ไข"
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
