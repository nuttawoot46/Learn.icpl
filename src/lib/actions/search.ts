import { supabase } from "@/lib/supabase";

export interface SearchResult {
  id: string;
  title: string;
  type: "track" | "module";
  description: string | null;
  href: string;
}

export async function globalSearch(query: string): Promise<SearchResult[]> {
  if (!query || query.trim().length < 2) return [];

  const q = `%${query.trim()}%`;

  const [tracksRes, modulesRes] = await Promise.all([
    supabase
      .from("training_tracks")
      .select("id, title, description")
      .ilike("title", q)
      .limit(5),
    supabase
      .from("modules")
      .select("id, title, description")
      .ilike("title", q)
      .eq("status", "published")
      .limit(5),
  ]);

  const results: SearchResult[] = [];

  (tracksRes.data || []).forEach((t) => {
    results.push({
      id: t.id,
      title: t.title,
      type: "track",
      description: t.description,
      href: `/tracks/${t.id}`,
    });
  });

  (modulesRes.data || []).forEach((m) => {
    results.push({
      id: m.id,
      title: m.title,
      type: "module",
      description: m.description,
      href: `/modules/${m.id}`,
    });
  });

  return results;
}
