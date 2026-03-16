import { useState, useEffect, useRef } from "react";
import { Link } from "react-router";
import { supabase } from "@/lib/supabase";
import { Search, Route, GraduationCap, SearchX, type LucideIcon } from "lucide-react";

interface SearchResult {
  id: string;
  title: string;
  type: "track" | "module";
  href: string;
}

export function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleChange(value: string) {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.trim().length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    debounceRef.current = setTimeout(async () => {
      const searchResults: SearchResult[] = [];
      const q = value.trim();

      const [tracksRes, modulesRes] = await Promise.all([
        supabase.from("training_tracks").select("id, title").ilike("title", `%${q}%`).limit(5),
        supabase.from("modules").select("id, title").ilike("title", `%${q}%`).eq("status", "published").limit(5),
      ]);

      tracksRes.data?.forEach((t) =>
        searchResults.push({ id: t.id, title: t.title, type: "track", href: `/tracks/${t.id}` })
      );
      modulesRes.data?.forEach((m) =>
        searchResults.push({ id: m.id, title: m.title, type: "module", href: `/modules/${m.id}` })
      );

      setResults(searchResults);
      setIsOpen(true);
      setIsLoading(false);
    }, 300);
  }

  const typeIcons: Record<string, LucideIcon> = {
    track: Route,
    module: GraduationCap,
  };

  const typeLabels: Record<string, string> = {
    track: "หลักสูตร",
    module: "บทเรียน",
  };

  return (
    <div ref={ref} className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
        <input
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-[#004F9F] focus:ring-1 focus:ring-[#004F9F] transition-colors"
          placeholder="ค้นหาหลักสูตร, บทเรียน..."
        />
        {isLoading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="loader !w-4 !h-4 !border-2" />
          </div>
        )}
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50 max-h-80 overflow-y-auto">
          {results.map((r) => {
            const IconComponent = typeIcons[r.type] || Route;
            return (
              <Link
                key={`${r.type}-${r.id}`}
                to={r.href}
                onClick={() => {
                  setIsOpen(false);
                  setQuery("");
                }}
                className="flex items-start gap-3 p-3 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-b-0"
              >
                <div className="w-8 h-8 rounded-lg bg-[#004F9F]/10 flex items-center justify-center shrink-0">
                  <IconComponent className="text-[#004F9F] w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{r.title}</p>
                  <p className="text-[10px] text-slate-400 font-medium uppercase">
                    {typeLabels[r.type]}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {isOpen && query.trim().length >= 2 && results.length === 0 && !isLoading && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-200 p-6 text-center z-50">
          <SearchX className="w-8 h-8 text-slate-300 mb-2 mx-auto" />
          <p className="text-sm text-slate-400">ไม่พบผลลัพธ์</p>
        </div>
      )}
    </div>
  );
}
