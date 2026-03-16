import { useState, useTransition } from "react";
import { useNavigate } from "react-router";
import { createArticle, updateArticle, submitForReview } from "@/lib/actions/knowledge";
import {
  FileText,
  Link2,
  Video,
  Upload,
  Save,
  Send,
  Loader2,
  Image,
  X,
} from "lucide-react";

const CATEGORIES = [
  "ทั่วไป",
  "เทคนิคการทำงาน",
  "ความปลอดภัย",
  "นโยบายบริษัท",
  "เทคโนโลยี",
  "การพัฒนาตนเอง",
  "อื่นๆ",
];

const CONTENT_TYPES = [
  { value: "article", label: "บทความ", icon: FileText },
  { value: "link", label: "ลิงก์", icon: Link2 },
  { value: "video", label: "วิดีโอ", icon: Video },
];

interface EditData {
  id: string;
  title: string;
  content_type: string;
  content: string | null;
  external_url: string | null;
  video_url: string | null;
  thumbnail_url: string | null;
  category: string;
  tags: string[];
}

export function KnowledgeCreateForm({ editData }: { editData?: EditData }) {
  const navigate = useNavigate();
  const [isPending, startTransition] = useTransition();
  const [contentType, setContentType] = useState(editData?.content_type || "article");
  const [title, setTitle] = useState(editData?.title || "");
  const [content, setContent] = useState(editData?.content || "");
  const [externalUrl, setExternalUrl] = useState(editData?.external_url || "");
  const [videoUrl, setVideoUrl] = useState(editData?.video_url || "");
  const [category, setCategory] = useState(editData?.category || "ทั่วไป");
  const [tags, setTags] = useState(editData?.tags?.join(", ") || "");
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(
    editData?.thumbnail_url || null
  );
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [action, setAction] = useState<"draft" | "submit">("draft");

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setThumbnailFile(file);
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("title", title);
    formData.append("contentType", contentType);
    formData.append("content", content);
    formData.append("externalUrl", externalUrl);
    formData.append("videoUrl", videoUrl);
    formData.append("category", category);
    formData.append("tags", tags);
    if (thumbnailFile) {
      formData.append("thumbnail", thumbnailFile);
    }

    startTransition(async () => {
      if (editData) {
        await updateArticle(editData.id, formData);
        if (action === "submit") {
          await submitForReview(editData.id);
        }
        navigate("/knowledge");
      } else {
        const result = await createArticle(formData);
        if (action === "submit" && result?.id) {
          await submitForReview(result.id);
        }
        navigate("/knowledge");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Content Type Tabs */}
      <div>
        <label className="text-sm font-semibold text-slate-700 mb-2 block">
          ประเภทเนื้อหา
        </label>
        <div className="flex items-center gap-2">
          {CONTENT_TYPES.map((type) => {
            const Icon = type.icon;
            return (
              <button
                key={type.value}
                type="button"
                onClick={() => setContentType(type.value)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  contentType === type.value
                    ? "bg-[#004F9F] text-white shadow-lg shadow-[#004F9F]/20"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <Icon className="w-4 h-4" />
                {type.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Title */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-700">
          ชื่อบทความ <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          placeholder="ชื่อบทความหรือหัวข้อ"
          className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
        />
      </div>

      {/* Content by type */}
      {contentType === "article" && (
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">
            เนื้อหาบทความ
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={12}
            placeholder="เขียนเนื้อหาบทความ..."
            className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3 font-mono text-sm"
          />
        </div>
      )}

      {contentType === "link" && (
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">
            URL ลิงก์ <span className="text-red-500">*</span>
          </label>
          <input
            type="url"
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
            required={contentType === "link"}
            placeholder="https://example.com/article"
            className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
          />
          <div className="space-y-2 mt-4">
            <label className="text-sm font-semibold text-slate-700">
              รายละเอียดเพิ่มเติม
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              placeholder="อธิบายเกี่ยวกับลิงก์นี้..."
              className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
            />
          </div>
        </div>
      )}

      {contentType === "video" && (
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">
            URL วิดีโอ <span className="text-red-500">*</span>
          </label>
          <input
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            required={contentType === "video"}
            placeholder="https://youtube.com/watch?v=... หรือ URL วิดีโอ"
            className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
          />
          <div className="space-y-2 mt-4">
            <label className="text-sm font-semibold text-slate-700">
              รายละเอียดวิดีโอ
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              placeholder="อธิบายเกี่ยวกับวิดีโอนี้..."
              className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Category */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">
            หมวดหมู่
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Tags */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">
            แท็ก (คั่นด้วยเครื่องหมายจุลภาค)
          </label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="เช่น ความปลอดภัย, การทำงาน, เทคนิค"
            className="w-full rounded-lg border-slate-200 bg-slate-50 focus:border-[#004F9F] focus:ring-[#004F9F] p-3"
          />
        </div>
      </div>

      {/* Thumbnail */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-700">
          ภาพปก (ไม่บังคับ)
        </label>
        {thumbnailPreview ? (
          <div className="relative w-64">
            <img
              src={thumbnailPreview}
              alt="Preview"
              className="w-full aspect-video object-cover rounded-lg border border-slate-200"
            />
            <button
              type="button"
              onClick={() => {
                setThumbnailPreview(null);
                setThumbnailFile(null);
              }}
              className="absolute top-2 right-2 p-1 bg-white/90 rounded-full hover:bg-white shadow-sm"
            >
              <X className="w-4 h-4 text-slate-600" />
            </button>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center w-64 aspect-video border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-[#004F9F]/50 hover:bg-[#004F9F]/5 transition-colors">
            <Image className="w-8 h-8 text-slate-400 mb-2" />
            <span className="text-sm text-slate-500">อัพโหลดภาพปก</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleThumbnailChange}
              className="hidden"
            />
          </label>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
        <button
          type="submit"
          disabled={isPending || !title}
          onClick={() => setAction("draft")}
          className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-sm transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending && action === "draft" ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {editData ? "บันทึกการแก้ไข" : "บันทึกเป็นแบบร่าง"}
        </button>
        <button
          type="submit"
          disabled={isPending || !title}
          onClick={() => setAction("submit")}
          className="px-6 py-2.5 bg-[#004F9F] hover:bg-[#004F9F]/90 text-white font-bold rounded-lg text-sm shadow-lg shadow-[#004F9F]/20 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending && action === "submit" ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          {editData ? "บันทึกและส่งอนุมัติ" : "ส่งอนุมัติ"}
        </button>
      </div>
    </form>
  );
}
