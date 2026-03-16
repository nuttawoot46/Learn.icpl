-- EduPulse LMS - Microsoft Calendar Integration
-- Adds token storage, start_date, and Outlook event tracking

-- ============================================
-- MICROSOFT TOKENS (for Graph API access)
-- ============================================
CREATE TABLE public.microsoft_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    access_token TEXT NOT NULL,
    refresh_token TEXT,
    expires_at TIMESTAMPTZ NOT NULL,
    scopes TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id)
);

CREATE INDEX idx_microsoft_tokens_user ON public.microsoft_tokens(user_id);
CREATE INDEX idx_microsoft_tokens_expires ON public.microsoft_tokens(expires_at);

ALTER TABLE public.microsoft_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own tokens"
    ON public.microsoft_tokens FOR ALL TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER tr_microsoft_tokens_updated
    BEFORE UPDATE ON public.microsoft_tokens
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ADD start_date TO profiles
-- ============================================
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS start_date DATE;

-- ============================================
-- UPDATE meetings TABLE
-- ============================================
-- Expand meeting_type constraint to support new types
ALTER TABLE public.meetings DROP CONSTRAINT IF EXISTS meetings_meeting_type_check;
ALTER TABLE public.meetings ADD CONSTRAINT meetings_meeting_type_check
    CHECK (meeting_type IN ('30_day', '60_day', '90_day', 'meeting_general', 'one_on_one_30', 'one_on_one_60', 'one_on_one_90'));

-- Add Outlook event tracking columns
ALTER TABLE public.meetings ADD COLUMN IF NOT EXISTS outlook_event_id TEXT;
ALTER TABLE public.meetings ADD COLUMN IF NOT EXISTS outlook_event_link TEXT;
