// Supabase Edge Function: generate-daily-articles
// สร้างบทความความรู้อัตโนมัติวันละ 5 บทความ ด้วย AI (OpenAI GPT-4o-mini)
//
// วิธีใช้:
// 1. ตั้ง secrets: supabase secrets set OPENAI_API_KEY=sk-xxx
// 2. Deploy: supabase functions deploy generate-daily-articles
// 3. ตั้ง cron ใน Supabase SQL Editor (ดู SQL ด้านล่าง)
//
// หรือเรียกด้วยมือ:
// curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/generate-daily-articles \
//   -H "Authorization: Bearer YOUR_ANON_KEY" \
//   -H "Content-Type: application/json"

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CATEGORIES = [
  "เทคนิคการทำงาน",
  "ความปลอดภัย",
  "นโยบายบริษัท",
  "เทคโนโลยี",
  "การพัฒนาตนเอง",
] as const;

const ARTICLE_COUNT = 5;

interface GeneratedArticle {
  title: string;
  content: string;
  category: string;
  tags: string[];
}

async function generateArticles(apiKey: string): Promise<GeneratedArticle[]> {
  const today = new Date().toLocaleDateString("th-TH", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const prompt = `คุณเป็นผู้เชี่ยวชาญด้านการพัฒนาบุคลากรในองค์กร (L&D Specialist) สำหรับบริษัทในประเทศไทย

สร้างบทความความรู้ ${ARTICLE_COUNT} บทความ สำหรับวันที่ ${today}

หมวดหมู่ที่ใช้ได้: ${CATEGORIES.join(", ")}

กฎ:
- เนื้อหาต้องเป็นภาษาไทย ยกเว้นศัพท์เทคนิค
- แต่ละบทความต้องคนละหมวดหมู่
- เนื้อหาต้องเป็นประโยชน์ต่อพนักงานในองค์กร
- เนื้อหาต้องยาวพอสมควร (อย่างน้อย 500 คำ) มีหัวข้อย่อย รายละเอียด ตัวอย่าง
- ใช้ Markdown format (## หัวข้อย่อย, - bullet points, **bold**)
- tags ให้ใส่ 2-4 คำที่เกี่ยวข้อง (ภาษาไทย)

ตอบเป็น JSON array เท่านั้น ไม่ต้องมี markdown code block:
[
  {
    "title": "หัวข้อบทความ",
    "content": "เนื้อหาบทความแบบ Markdown",
    "category": "หมวดหมู่",
    "tags": ["แท็ก1", "แท็ก2"]
  }
]`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "คุณเป็น AI ที่สร้างเนื้อหาการเรียนรู้สำหรับองค์กร ตอบเป็น JSON เท่านั้น",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.8,
      max_tokens: 8000,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OpenAI API error: ${response.status} - ${err}`);
  }

  const data = await response.json();
  const text = data.choices[0].message.content.trim();

  // Parse JSON — handle potential markdown code block wrapping
  const jsonStr = text.replace(/^```json?\n?/, "").replace(/\n?```$/, "");
  return JSON.parse(jsonStr) as GeneratedArticle[];
}

function generateSlug(title: string): string {
  const timestamp = Date.now();
  const sanitized = title
    .toLowerCase()
    .replace(/[^\u0E00-\u0E7Fa-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 80);
  return `${sanitized}-${timestamp}`;
}

Deno.serve(async (req) => {
  // CORS
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers":
          "authorization, x-client-info, apikey, content-type",
      },
    });
  }

  try {
    const openaiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiKey) {
      throw new Error(
        "OPENAI_API_KEY not set. Run: supabase secrets set OPENAI_API_KEY=sk-xxx"
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // ดึง system author: ลอง hr_admin ก่อน ถ้าไม่มีใช้ user คนแรก
    let { data: systemAuthor } = await supabase
      .from("profiles")
      .select("id")
      .eq("role", "hr_admin")
      .limit(1)
      .single();

    if (!systemAuthor) {
      const { data: fallback } = await supabase
        .from("profiles")
        .select("id")
        .limit(1)
        .single();
      systemAuthor = fallback;
    }

    if (!systemAuthor) {
      throw new Error("No user found to use as article author");
    }

    console.log("Generating articles with AI...");
    const articles = await generateArticles(openaiKey);
    console.log(`Generated ${articles.length} articles`);

    const inserted = [];
    for (const article of articles) {
      // ตรวจสอบ category ที่ถูกต้อง
      const validCategory = CATEGORIES.includes(
        article.category as (typeof CATEGORIES)[number]
      )
        ? article.category
        : "ทั่วไป";

      const slug = generateSlug(article.title);

      const { data, error } = await supabase
        .from("knowledge_articles")
        .insert({
          author_id: systemAuthor.id,
          title: article.title,
          slug,
          content_type: "article",
          content: article.content,
          category: validCategory,
          tags: article.tags || [],
          status: "approved",
          reviewed_by: systemAuthor.id,
          reviewed_at: new Date().toISOString(),
          published_at: new Date().toISOString(),
        })
        .select("id, title")
        .single();

      if (error) {
        console.error(`Failed to insert "${article.title}":`, error.message);
      } else {
        inserted.push(data);
        console.log(`Inserted: ${data.title}`);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `สร้างบทความสำเร็จ ${inserted.length}/${articles.length} บทความ`,
        articles: inserted,
      }),
      {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
});
