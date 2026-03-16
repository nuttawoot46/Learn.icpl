import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth-context";
import { OverdueBanner } from "@/components/ui/overdue-banner";
import {
  Search,
  BookOpen,
  Clock,
  CheckCircle2,
  Award,
  TrendingUp,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Eye,
  FileText,
  LinkIcon,
  Play,
  Newspaper,
} from "lucide-react";
import { useState, useRef } from "react";
import { useNavigate } from "react-router";

const categoryColors: Record<string, string> = {
  ทั่วไป: "bg-slate-100 text-slate-600",
  เทคนิคการทำงาน: "bg-blue-100 text-blue-700",
  ความปลอดภัย: "bg-red-100 text-red-700",
  นโยบายบริษัท: "bg-purple-100 text-purple-700",
  เทคโนโลยี: "bg-cyan-100 text-cyan-700",
  การพัฒนาตนเอง: "bg-green-100 text-green-700",
  อื่นๆ: "bg-amber-100 text-amber-700",
};

const typeIcons: Record<string, typeof FileText> = {
  article: FileText,
  link: LinkIcon,
  video: Play,
};

export default function HomePage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const carouselRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["home", user!.id],
    queryFn: async () => {
      const [
        { data: tracks },
        { data: progress },
        { data: activities },
        { count: overdueCount },
        { data: articles },
      ] = await Promise.all([
        supabase.from("training_tracks").select("*").order("created_at"),
        supabase
          .from("user_progress")
          .select("track_id, module_id, completion_percentage, status")
          .eq("user_id", user!.id),
        supabase
          .from("activity_log")
          .select("*")
          .eq("user_id", user!.id)
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("assignments")
          .select("*", { count: "exact", head: true })
          .eq("employee_id", user!.id)
          .in("status", ["assigned", "in_progress"])
          .lt("due_date", new Date().toISOString().split("T")[0]),
        supabase
          .from("knowledge_articles")
          .select(
            "id, title, content_type, category, thumbnail_url, view_count, published_at, profiles:author_id(first_name, last_name)"
          )
          .eq("status", "approved")
          .order("published_at", { ascending: false })
          .limit(10),
      ]);
      return { tracks, progress, activities, overdueCount, articles };
    },
  });

  if (isLoading)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="loader" />
      </div>
    );

  const { tracks, progress, activities, overdueCount, articles } = data || {};

  // Stats
  const totalTracks = tracks?.length || 0;
  const inProgressTracks = new Set(
    progress?.filter((p) => p.status === "in_progress").map((p) => p.track_id)
  ).size;
  const completedModules =
    progress?.filter((p) => p.status === "completed").length || 0;

  // Search handler
  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/modules?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Carousel scroll
  const scrollCarousel = (direction: "left" | "right") => {
    if (!carouselRef.current) return;
    const scrollAmount = 320;
    carouselRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  // Greeting based on time
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "สวัสดีตอนเช้า" : hour < 17 ? "สวัสดีตอนบ่าย" : "สวัสดีตอนเย็น";

  const firstName = profile?.first_name || user?.email?.split("@")[0] || "";

  return (
    <div className="page-enter">
      {(overdueCount ?? 0) > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <OverdueBanner overdueCount={overdueCount!} />
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#004F9F] via-[#003F7F] to-[#002F5F]">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full -translate-y-1/2 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-cyan-300 rounded-full translate-y-1/2 -translate-x-1/3" />
          <div className="absolute top-1/2 left-1/2 w-48 h-48 bg-white rounded-full -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="max-w-2xl">
            <p className="text-cyan-200 text-sm font-medium mb-2">
              EduPulse LMS — แพลตฟอร์มการเรียนรู้
            </p>
            <h1 className="text-3xl md:text-4xl font-black text-white mb-3 leading-tight">
              {greeting}, {firstName}!
            </h1>
            <p className="text-blue-100 text-lg mb-8">
              เริ่มต้นเรียนรู้และพัฒนาทักษะของคุณได้เลย
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="relative max-w-xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="ค้นหาหลักสูตรหรือบทเรียนที่คุณสนใจ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-28 py-3.5 rounded-xl bg-white text-slate-900 placeholder-slate-400 shadow-lg focus:outline-none focus:ring-2 focus:ring-cyan-300 text-sm"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#004F9F] text-white px-5 py-2 rounded-lg text-sm font-bold hover:bg-[#003F7F] transition-colors"
              >
                ค้นหา
              </button>
            </form>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/15 rounded-lg">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-black text-white">{totalTracks}</p>
                  <p className="text-xs text-blue-200">หลักสูตรทั้งหมด</p>
                </div>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/15 rounded-lg">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-black text-white">{inProgressTracks}</p>
                  <p className="text-xs text-blue-200">กำลังเรียน</p>
                </div>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/15 rounded-lg">
                  <CheckCircle2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-black text-white">{completedModules}</p>
                  <p className="text-xs text-blue-200">บทเรียนที่เสร็จสิ้น</p>
                </div>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/15 rounded-lg">
                  <Award className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-black text-white">
                    {tracks
                      ? tracks.filter((t) => {
                          const tp =
                            progress?.filter((p) => p.track_id === t.id) || [];
                          return (
                            tp.length > 0 &&
                            tp.every((p) => p.status === "completed")
                          );
                        }).length
                      : 0}
                  </p>
                  <p className="text-xs text-blue-200">หลักสูตรที่สำเร็จ</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Daily Knowledge Carousel */}
        {articles && articles.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-1 h-7 bg-[#004F9F] rounded-full" />
                <Newspaper className="w-5 h-5 text-[#004F9F]" />
                <h2 className="text-xl font-bold text-slate-900">
                  หัวข้อความรู้ประจำวัน
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => scrollCarousel("left")}
                  className="p-2 rounded-full bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-sm"
                  aria-label="เลื่อนซ้าย"
                >
                  <ChevronLeft className="w-5 h-5 text-slate-600" />
                </button>
                <button
                  onClick={() => scrollCarousel("right")}
                  className="p-2 rounded-full bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-sm"
                  aria-label="เลื่อนขวา"
                >
                  <ChevronRight className="w-5 h-5 text-slate-600" />
                </button>
                <Link
                  to="/knowledge"
                  className="ml-2 text-sm text-[#004F9F] font-semibold hover:underline flex items-center gap-1"
                >
                  ดูทั้งหมด <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div
              ref={carouselRef}
              className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {articles.map((article) => {
                const TypeIcon = typeIcons[article.content_type] || FileText;
                const prof = article.profiles as unknown as { first_name: string; last_name: string } | null;
                const authorName = prof
                  ? `${prof.first_name} ${prof.last_name}`
                  : "ผู้เขียน";

                return (
                  <Link
                    key={article.id}
                    to={`/knowledge/${article.id}`}
                    className="group flex-shrink-0 w-[300px] snap-start bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg hover:border-[#004F9F]/20 transition-all duration-300 hover:-translate-y-1"
                  >
                    {/* Thumbnail */}
                    <div className="h-44 relative overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100">
                      {article.thumbnail_url ? (
                        <img
                          src={article.thumbnail_url}
                          alt=""
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#004F9F]/5 to-[#004F9F]/10">
                          <TypeIcon className="w-14 h-14 text-[#004F9F]/20" />
                        </div>
                      )}
                      {/* Type badge */}
                      <div className="absolute top-3 right-3">
                        <div className="flex items-center gap-1 px-2 py-1 bg-black/50 backdrop-blur-sm rounded-full">
                          <TypeIcon className="w-3 h-3 text-white" />
                          <span className="text-[10px] text-white font-medium">
                            {article.content_type === "article"
                              ? "บทความ"
                              : article.content_type === "video"
                              ? "วิดีโอ"
                              : "ลิงก์"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5">
                      <h3 className="font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-[#004F9F] transition-colors leading-snug text-sm">
                        {article.title}
                      </h3>

                      <div className="flex items-center justify-between mt-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            categoryColors[article.category] ||
                            "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {article.category}
                        </span>
                        <div className="flex items-center gap-1 text-slate-400">
                          <Eye className="w-3.5 h-3.5" />
                          <span className="text-xs">
                            {article.view_count.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Author + Date */}
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
                        <span className="text-xs text-slate-500 truncate max-w-[140px]">
                          {authorName}
                        </span>
                        {article.published_at && (
                          <span className="text-[10px] text-slate-400">
                            {new Date(article.published_at).toLocaleDateString(
                              "th-TH",
                              {
                                day: "numeric",
                                month: "short",
                              }
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Training Tracks Section */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-1 h-7 bg-[#004F9F] rounded-full" />
              <h2 className="text-xl font-bold text-slate-900">
                หลักสูตรฝึกอบรมทั้งหมด
              </h2>
            </div>
            <Link
              to="/tracks"
              className="text-sm text-[#004F9F] font-semibold hover:underline flex items-center gap-1"
            >
              ดูทั้งหมด <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {tracks?.map((track) => {
              const trackProgress =
                progress?.filter((p) => p.track_id === track.id) || [];
              const avgProgress = trackProgress.length
                ? Math.round(
                    trackProgress.reduce(
                      (s, p) => s + p.completion_percentage,
                      0
                    ) / trackProgress.length
                  )
                : 0;
              const allComplete =
                trackProgress.length > 0 &&
                trackProgress.every((p) => p.status === "completed");
              const isInProgress = trackProgress.some(
                (p) => p.status === "in_progress"
              );

              return (
                <Link
                  key={track.id}
                  to={`/tracks/${track.id}`}
                  className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg hover:border-[#004F9F]/20 transition-all duration-300 hover:-translate-y-1"
                >
                  {/* Image */}
                  <div className="h-40 bg-gradient-to-br from-slate-100 to-slate-200 relative overflow-hidden">
                    {track.image_url ? (
                      <img
                        src={track.image_url}
                        alt=""
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#004F9F]/5 to-[#004F9F]/15">
                        <BookOpen className="w-12 h-12 text-[#004F9F]/30" />
                      </div>
                    )}
                    {/* Badge */}
                    <div className="absolute top-3 left-3">
                      <span
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wide shadow-sm ${
                          allComplete
                            ? "bg-green-500 text-white"
                            : track.type === "required"
                            ? "bg-red-500 text-white"
                            : isInProgress
                            ? "bg-amber-500 text-white"
                            : "bg-white/90 text-slate-600 backdrop-blur-sm"
                        }`}
                      >
                        {allComplete
                          ? "เสร็จสิ้น"
                          : track.type === "required"
                          ? "บังคับ"
                          : isInProgress
                          ? "กำลังเรียน"
                          : "ยังไม่เริ่ม"}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <h3 className="font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-[#004F9F] transition-colors leading-snug">
                      {track.title}
                    </h3>
                    {track.description && (
                      <p className="text-xs text-slate-500 mb-4 line-clamp-2 leading-relaxed">
                        {track.description}
                      </p>
                    )}

                    {/* Progress */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-slate-400">ความคืบหน้า</span>
                        <span
                          className={`font-bold ${
                            allComplete ? "text-green-600" : "text-[#004F9F]"
                          }`}
                        >
                          {avgProgress}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            allComplete ? "bg-green-500" : "bg-[#004F9F]"
                          }`}
                          style={{ width: `${avgProgress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Activity & Quick Links */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Activity */}
          <section className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-1 h-7 bg-[#004F9F] rounded-full" />
              <h2 className="text-xl font-bold text-slate-900">กิจกรรมล่าสุด</h2>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
              {activities?.length ? (
                activities.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors"
                  >
                    <div className="w-9 h-9 flex items-center justify-center rounded-full bg-[#004F9F]/10 shrink-0">
                      <TrendingUp className="w-4 h-4 text-[#004F9F]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700 truncate">
                        {a.description}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {new Date(a.created_at).toLocaleDateString("th-TH", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                  </div>
                ))
              ) : (
                <div className="px-6 py-12 text-center">
                  <TrendingUp className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm text-slate-400">
                    ยังไม่มีกิจกรรมล่าสุด
                  </p>
                  <p className="text-xs text-slate-300 mt-1">
                    เริ่มเรียนหลักสูตรเพื่อดูกิจกรรมของคุณ
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Quick Links */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-1 h-7 bg-[#004F9F] rounded-full" />
              <h2 className="text-xl font-bold text-slate-900">เมนูลัด</h2>
            </div>
            <div className="space-y-3">
              <Link
                to="/tracks"
                className="flex items-center gap-4 bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md hover:border-[#004F9F]/20 transition-all group"
              >
                <div className="p-3 bg-[#004F9F]/10 rounded-xl group-hover:bg-[#004F9F]/15 transition-colors">
                  <BookOpen className="w-5 h-5 text-[#004F9F]" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-900">หลักสูตรของฉัน</p>
                  <p className="text-xs text-slate-500">
                    ดูหลักสูตรทั้งหมดที่กำลังเรียน
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#004F9F] transition-colors" />
              </Link>

              <Link
                to="/knowledge"
                className="flex items-center gap-4 bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md hover:border-[#004F9F]/20 transition-all group"
              >
                <div className="p-3 bg-cyan-50 rounded-xl group-hover:bg-cyan-100 transition-colors">
                  <Search className="w-5 h-5 text-cyan-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-900">คลังความรู้</p>
                  <p className="text-xs text-slate-500">
                    ค้นหาบทความและเอกสารที่เป็นประโยชน์
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-cyan-600 transition-colors" />
              </Link>

              <Link
                to="/timeline"
                className="flex items-center gap-4 bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md hover:border-[#004F9F]/20 transition-all group"
              >
                <div className="p-3 bg-amber-50 rounded-xl group-hover:bg-amber-100 transition-colors">
                  <Clock className="w-5 h-5 text-amber-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-900">ไทม์ไลน์</p>
                  <p className="text-xs text-slate-500">
                    ดูกำหนดการฝึกอบรมของคุณ
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-amber-600 transition-colors" />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
