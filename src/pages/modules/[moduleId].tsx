import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { MarkCompleteButton } from "@/components/modules/mark-complete-button";
import { PdfViewer } from "@/components/viewer/pdf-viewer";
import { FileUpload } from "@/components/evidence/file-upload";
import { EvidenceGallery } from "@/components/evidence/evidence-gallery";
import { CommentThread } from "@/components/comments/comment-thread";
import {
  ArrowLeft,
  BadgeCheck,
  Play,
  ClipboardList,
  CheckCircle,
  Circle,
  Upload,
  ChevronRight,
  CircleDot,
  RefreshCw,
  FileQuestion,
  FileText,
  LayoutGrid,
  Download,
} from "lucide-react";
import { type ReactNode } from "react";

function formatFileSize(bytes: number): string {
  if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${bytes} B`;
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
  // SharePoint / MS Stream (already an embed URL)
  if (url.includes("sharepoint.com") && url.includes("embed.aspx")) return url;
  if (url.includes("web.microsoftstream.com/embed")) return url;
  return null;
}

function getFileIcon(fileType: string): { icon: ReactNode; bg: string; text: string } {
  switch (fileType) {
    case "pdf":
      return { icon: <FileText className="w-5 h-5" />, bg: "bg-red-50", text: "text-red-600" };
    case "docx":
    case "doc":
      return { icon: <FileText className="w-5 h-5" />, bg: "bg-blue-50", text: "text-blue-600" };
    case "xlsx":
    case "xls":
      return { icon: <LayoutGrid className="w-5 h-5" />, bg: "bg-green-50", text: "text-green-600" };
    default:
      return { icon: <FileText className="w-5 h-5" />, bg: "bg-slate-50", text: "text-slate-600" };
  }
}

export default function ModuleDetailPage() {
  const { moduleId } = useParams();
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["module", moduleId, user!.id],
    queryFn: async () => {
      // Fetch module with track info
      const { data: mod } = await supabase
        .from("modules")
        .select("*, training_tracks(id, title)")
        .eq("id", moduleId!)
        .single();

      if (!mod) throw new Error("Module not found");

      const track = mod.training_tracks as { id: string; title: string } | null;

      // Fetch independent data in parallel
      const [
        { data: progress },
        { data: resources },
        instructorResult,
        { data: nextModule },
        { data: quiz },
        { data: assignment },
      ] = await Promise.all([
        supabase.from("user_progress").select("*").eq("user_id", user!.id).eq("module_id", moduleId!).single(),
        supabase.from("resources").select("*").eq("module_id", moduleId!),
        mod.instructor_id
          ? supabase.from("profiles").select("first_name, last_name, job_title, avatar_url").eq("id", mod.instructor_id).single()
          : Promise.resolve({ data: null }),
        supabase.from("modules").select("id, title").eq("track_id", mod.track_id).eq("status", "published").gt("sequence", mod.sequence).order("sequence").limit(1).single(),
        supabase.from("quizzes").select("id, title, pass_score_percentage, max_attempts").eq("module_id", moduleId!).maybeSingle(),
        supabase.from("assignments").select("id").eq("employee_id", user!.id).eq("content_type", "module").eq("content_id", moduleId!).maybeSingle(),
      ]);

      const instructor = instructorResult.data;

      // Fetch dependent data in parallel
      const [quizAttemptsResult, evidenceResult, commentsResult] = await Promise.all([
        quiz
          ? supabase.from("quiz_attempts").select("score_percentage, passed, created_at").eq("quiz_id", quiz.id).eq("user_id", user!.id).order("created_at", { ascending: false })
          : Promise.resolve({ data: [] as { score_percentage: number; passed: boolean; created_at: string }[] }),
        assignment
          ? supabase.from("evidence_uploads").select("*").eq("assignment_id", assignment.id).order("created_at", { ascending: false })
          : Promise.resolve({ data: [] as { id: string; file_name: string; file_type: string; file_url: string; file_size_bytes: number; description: string | null; status: string; review_comment: string | null; created_at: string }[] }),
        assignment
          ? supabase.from("comments").select("id, body, is_edited, created_at, author_id, profiles:author_id(first_name, last_name, avatar_url, role)").eq("parent_type", "assignment").eq("parent_id", assignment.id).order("created_at")
          : Promise.resolve({ data: [] as never[] }),
      ]);

      const quizAttempts = quizAttemptsResult.data || [];
      const evidenceItems = evidenceResult.data || [];
      const comments = (commentsResult.data || []).map((c: Record<string, unknown>) => ({
        id: c.id as string,
        body: c.body as string,
        is_edited: c.is_edited as boolean,
        created_at: c.created_at as string,
        author_id: c.author_id as string,
        profiles: c.profiles as unknown as { first_name: string; last_name: string; avatar_url: string | null },
      }));

      return { mod, track, progress, resources, instructor, nextModule, quiz, assignment, quizAttempts, evidenceItems, comments };
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  if (!data?.mod) return <div className="text-center py-16"><p className="text-slate-500">ไม่พบบทเรียน</p></div>;

  const { mod, track, progress, resources, instructor, nextModule, quiz, assignment, quizAttempts, evidenceItems, comments } = data;

  // Find PDF resources for inline viewing
  const pdfResources = resources?.filter((r) => r.file_type === "pdf") || [];

  const completionPct = progress?.completion_percentage || 0;
  const isCompleted = progress?.status === "completed";
  const objectives = (mod.learning_objectives as string[]) || [];
  const quizPassed = quizAttempts.some((a) => a.passed);
  const embedUrl = mod.video_url ? getEmbedUrl(mod.video_url) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Top Bar */}
      <div className="flex items-center gap-4 mb-8">
        <Link
          to={track ? `/tracks/${track.id}` : "/home"}
          className="flex items-center gap-2 text-slate-600 hover:text-[#004F9F] transition-colors group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-semibold">กลับไปที่ {track?.title || "หน้าหลัก"}</span>
        </Link>
        <div className="h-6 w-px bg-slate-200 mx-2" />
        <div className="flex items-center gap-2">
          <BadgeCheck className="w-5 h-5 text-[#004F9F]" />
          <h1 className="text-lg font-bold tracking-tight">{mod.title}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-8">
          {/* Video Player Section */}
          <div className="relative group aspect-video bg-black rounded-xl overflow-hidden shadow-2xl ring-1 ring-slate-200">
            {embedUrl ? (
              /* Embedded video (YouTube, Vimeo, Loom) */
              <iframe
                src={embedUrl}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title={mod.title}
              />
            ) : mod.video_url ? (
              /* Direct video file URL */
              <video
                className="w-full h-full object-cover"
                src={mod.video_url}
                controls
                poster=""
              />
            ) : (
              /* No video placeholder */
              <>
                <div className="absolute inset-0 bg-gradient-to-br from-[#004F9F]/80 to-slate-900" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full bg-[#004F9F] text-white flex items-center justify-center shadow-lg">
                    <Play className="w-8 h-8" />
                  </div>
                </div>
                <div className="absolute bottom-0 inset-x-0 p-4 pt-10 bg-gradient-to-t from-black/90 to-transparent">
                  <div className="relative w-full h-1.5 bg-white/30 rounded-full overflow-hidden mb-3">
                    <div
                      className="absolute top-0 left-0 h-full bg-[#004F9F]"
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-white text-xs font-medium">
                    <span>บทเรียน {mod.duration_minutes} นาที</span>
                    <span>เรียนแล้ว {completionPct}%</span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* PDF Viewer for PDF resources */}
          {pdfResources.length > 0 && (
            <div className="space-y-4">
              {pdfResources.map((pdf) => (
                <PdfViewer key={pdf.id} url={pdf.file_url} title={pdf.title} />
              ))}
            </div>
          )}

          {/* Tabs & Content */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <nav className="flex gap-8 border-b border-slate-200 mb-6">
              <button className="pb-4 text-sm font-bold text-[#004F9F] border-b-2 border-[#004F9F]">
                ภาพรวม
              </button>
              <button className="pb-4 text-sm font-semibold text-slate-500 hover:text-slate-700 transition-colors">
                วัตถุประสงค์หลัก
              </button>
              <button className="pb-4 text-sm font-semibold text-slate-500 hover:text-slate-700 transition-colors">
                เอกสารประกอบ
              </button>
            </nav>
            <div className="space-y-6">
              <div className="prose prose-slate max-w-none">
                <p className="text-slate-600 leading-relaxed">{mod.description}</p>
              </div>

              {objectives.length > 0 && (
                <div>
                  <h3 className="text-base font-bold mb-4 flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-[#004F9F]" />
                    วัตถุประสงค์การเรียนรู้
                  </h3>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {objectives.map((obj, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100"
                      >
                        {isCompleted || i < Math.floor(objectives.length * (completionPct / 100)) ? (
                          <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-300 shrink-0" />
                        )}
                        <span className="text-sm">{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Evidence Upload Section */}
          {assignment && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <h3 className="text-base font-bold mb-4 flex items-center gap-2">
                <Upload className="w-5 h-5 text-[#004F9F]" />
                ส่งหลักฐานการเรียน
              </h3>
              <FileUpload assignmentId={assignment.id} />
              {evidenceItems.length > 0 && (
                <div className="mt-6 pt-6 border-t border-slate-100">
                  <EvidenceGallery evidence={evidenceItems} canDelete />
                </div>
              )}
            </div>
          )}

          {/* Comments Section */}
          {assignment && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <CommentThread
                comments={comments}
                parentType="assignment"
                parentId={assignment.id}
                currentUserId={user!.id}
              />
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Module Progress Card */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">
              ความคืบหน้าบทเรียน
            </h3>
            <div className="mb-6">
              <div className="flex justify-between text-xs font-bold mb-2">
                <span>
                  สถานะ:{" "}
                  {isCompleted
                    ? "เสร็จสิ้น"
                    : completionPct > 0
                    ? "กำลังเรียน"
                    : "ยังไม่เริ่ม"}
                </span>
                <span className="text-[#004F9F]">{completionPct}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full">
                <div
                  className={`h-full rounded-full ${isCompleted ? "bg-emerald-500" : "bg-[#004F9F]"}`}
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>
            <MarkCompleteButton
              moduleId={moduleId!}
              trackId={mod.track_id}
              isCompleted={isCompleted}
              hasQuiz={!!quiz}
              quizPassed={quizPassed}
            />
            {nextModule && (
              <Link
                to={`/modules/${nextModule.id}`}
                className="mt-4 w-full flex items-center justify-center gap-1 text-sm font-semibold text-slate-600 hover:text-[#004F9F] transition-colors py-2"
              >
                ถัดไป: {nextModule.title}
                <ChevronRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          {/* Quiz Card */}
          {quiz && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">
                แบบทดสอบ
              </h3>
              <div className="space-y-3">
                <p className="text-sm font-semibold">{quiz.title}</p>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <CircleDot className="w-4 h-4" />
                    คะแนนผ่าน {quiz.pass_score_percentage}%
                  </span>
                  {quiz.max_attempts > 0 && (
                    <span className="flex items-center gap-1">
                      <RefreshCw className="w-4 h-4" />
                      สอบได้ {quiz.max_attempts} ครั้ง
                    </span>
                  )}
                </div>

                {quizPassed ? (
                  <div className="flex items-center gap-2 p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                    <div>
                      <p className="text-sm font-bold text-emerald-700">ผ่านแล้ว</p>
                      <p className="text-[10px] text-emerald-600">
                        คะแนนสูงสุด: {Math.max(...quizAttempts.map((a) => a.score_percentage))}%
                      </p>
                    </div>
                  </div>
                ) : (
                  <Link
                    to={`/modules/${moduleId}/quiz`}
                    className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-lg text-sm transition-colors"
                  >
                    <FileQuestion className="w-5 h-5" />
                    {quizAttempts.length > 0 ? "ทำแบบทดสอบอีกครั้ง" : "เริ่มทำแบบทดสอบ"}
                  </Link>
                )}

                {quizAttempts.length > 0 && (
                  <div className="text-xs text-slate-400">
                    ทำไปแล้ว {quizAttempts.length} ครั้ง
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Resources Card */}
          {resources && resources.length > 0 && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">
                เอกสารดาวน์โหลด
              </h3>
              <div className="space-y-3">
                {resources.map((res) => {
                  const fileIcon = getFileIcon(res.file_type);
                  return (
                    <div
                      key={res.id}
                      className="flex items-center justify-between p-3 rounded-lg border border-slate-100 bg-slate-50 group"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 ${fileIcon.bg} ${fileIcon.text} flex items-center justify-center rounded-lg`}
                        >
                          {fileIcon.icon}
                        </div>
                        <div>
                          <p className="text-xs font-bold truncate max-w-[140px]">{res.title}</p>
                          <p className="text-[10px] text-slate-500 uppercase">
                            {formatFileSize(res.file_size_bytes)}
                          </p>
                        </div>
                      </div>
                      <a
                        href={res.file_url}
                        className="p-2 text-slate-400 hover:text-[#004F9F] transition-colors"
                        download
                      >
                        <Download className="w-5 h-5" />
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Instructor Card */}
          {instructor && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">
                ผู้สอน
              </h3>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#004F9F]/10 border border-[#004F9F]/20 flex items-center justify-center overflow-hidden">
                  {instructor.avatar_url ? (
                    <img
                      src={instructor.avatar_url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-[#004F9F] font-bold text-sm">
                      {instructor.first_name?.[0]}
                      {instructor.last_name?.[0]}
                    </span>
                  )}
                </div>
                <div>
                  <p className="font-bold text-sm">
                    {instructor.first_name} {instructor.last_name}
                  </p>
                  <p className="text-xs text-slate-500">{instructor.job_title}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
