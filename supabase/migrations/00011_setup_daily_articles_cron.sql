-- ============================================================
-- ตั้งค่า Cron Job สร้างบทความอัตโนมัติวันละ 5 บทความ
-- ============================================================
-- วิธีใช้: รัน SQL นี้ใน Supabase SQL Editor
--
-- ก่อนรัน:
-- 1. Deploy Edge Function: supabase functions deploy generate-daily-articles
-- 2. ตั้ง secret: supabase secrets set OPENAI_API_KEY=sk-xxx
-- 3. เปิด pg_cron extension (ไปที่ Database > Extensions > ค้นหา pg_cron > Enable)
-- ============================================================

-- เปิด extensions ที่จำเป็น
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- ลบ cron job เก่า (ถ้ามี)
SELECT cron.unschedule('generate-daily-articles')
WHERE EXISTS (
    SELECT 1 FROM cron.job WHERE jobname = 'generate-daily-articles'
);

-- ตั้ง cron job: ทุกวัน เวลา 06:00 (Asia/Bangkok = UTC+7 → 23:00 UTC วันก่อนหน้า)
SELECT cron.schedule(
    'generate-daily-articles',           -- ชื่อ job
    '0 23 * * *',                        -- ทุกวัน 23:00 UTC = 06:00 Bangkok
    $$
    SELECT net.http_post(
        url := (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'supabase_url') || '/functions/v1/generate-daily-articles',
        headers := jsonb_build_object(
            'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'service_role_key'),
            'Content-Type', 'application/json'
        ),
        body := '{}'::jsonb
    );
    $$
);

-- ============================================================
-- ทางเลือก: ถ้าไม่ใช้ Vault ให้แทนด้วย URL ตรง
-- ============================================================
-- SELECT cron.schedule(
--     'generate-daily-articles',
--     '0 23 * * *',
--     $$
--     SELECT net.http_post(
--         url := 'https://unqwrtrozogifglgeshz.supabase.co/functions/v1/generate-daily-articles',
--         headers := '{"Authorization": "Bearer YOUR_SERVICE_ROLE_KEY", "Content-Type": "application/json"}'::jsonb,
--         body := '{}'::jsonb
--     );
--     $$
-- );

-- ตรวจสอบ job ที่สร้างแล้ว
-- SELECT * FROM cron.job;
