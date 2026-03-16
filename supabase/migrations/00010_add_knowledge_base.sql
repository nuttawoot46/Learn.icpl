-- ============================================
-- MIGRATION 00010: Knowledge Base (คลังความรู้)
-- ============================================

-- ============================================
-- SECTION 1: Add notification types
-- ============================================
ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'knowledge_submitted';
ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'knowledge_approved';
ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'knowledge_rejected';

-- ============================================
-- SECTION 2: Knowledge Articles Table
-- ============================================
CREATE TABLE public.knowledge_articles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    content_type TEXT NOT NULL CHECK (content_type IN ('article', 'link', 'video')),
    content TEXT, -- rich text for articles
    external_url TEXT, -- for link type
    video_url TEXT, -- for video type
    thumbnail_url TEXT,
    category TEXT NOT NULL DEFAULT 'ทั่วไป' CHECK (category IN (
        'ทั่วไป', 'เทคนิคการทำงาน', 'ความปลอดภัย', 'นโยบายบริษัท', 'เทคโนโลยี', 'การพัฒนาตนเอง', 'อื่นๆ'
    )),
    tags TEXT[] DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'approved', 'rejected')),
    reviewed_by UUID REFERENCES public.profiles(id),
    reviewed_at TIMESTAMPTZ,
    review_comment TEXT,
    published_at TIMESTAMPTZ,
    view_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_knowledge_author ON public.knowledge_articles(author_id);
CREATE INDEX idx_knowledge_status ON public.knowledge_articles(status);
CREATE INDEX idx_knowledge_category ON public.knowledge_articles(category);
CREATE INDEX idx_knowledge_published ON public.knowledge_articles(published_at DESC) WHERE status = 'approved';
CREATE UNIQUE INDEX idx_knowledge_slug ON public.knowledge_articles(slug);

-- Updated at trigger
CREATE TRIGGER tr_knowledge_articles_updated
    BEFORE UPDATE ON public.knowledge_articles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- SECTION 3: Auto-generate slug from title
-- ============================================
CREATE OR REPLACE FUNCTION generate_knowledge_slug()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.slug IS NULL OR NEW.slug = '' THEN
        NEW.slug := LOWER(REPLACE(REPLACE(NEW.title, ' ', '-'), '.', '')) || '-' || EXTRACT(EPOCH FROM NOW())::INTEGER;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_knowledge_slug
    BEFORE INSERT ON public.knowledge_articles
    FOR EACH ROW EXECUTE FUNCTION generate_knowledge_slug();

-- ============================================
-- SECTION 4: Increment view count function
-- ============================================
CREATE OR REPLACE FUNCTION increment_view_count(article_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE public.knowledge_articles
    SET view_count = view_count + 1
    WHERE id = article_id AND status = 'approved';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- SECTION 5: Row Level Security
-- ============================================
ALTER TABLE public.knowledge_articles ENABLE ROW LEVEL SECURITY;

-- Anyone can see approved articles
CREATE POLICY "Approved articles visible to all authenticated"
    ON public.knowledge_articles FOR SELECT TO authenticated
    USING (status = 'approved');

-- Authors can see their own articles (any status)
CREATE POLICY "Authors can see own articles"
    ON public.knowledge_articles FOR SELECT TO authenticated
    USING (author_id = auth.uid());

-- hr_admin can see all articles
CREATE POLICY "HR admin can see all articles"
    ON public.knowledge_articles FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'hr_admin'
        )
    );

-- Anyone can create articles
CREATE POLICY "Authenticated users can create articles"
    ON public.knowledge_articles FOR INSERT TO authenticated
    WITH CHECK (author_id = auth.uid());

-- Authors can update their own draft/rejected articles
CREATE POLICY "Authors can update own draft/rejected articles"
    ON public.knowledge_articles FOR UPDATE TO authenticated
    USING (author_id = auth.uid() AND status IN ('draft', 'rejected'))
    WITH CHECK (author_id = auth.uid());

-- hr_admin can update any article (for approval/rejection)
CREATE POLICY "HR admin can update any article"
    ON public.knowledge_articles FOR UPDATE TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'hr_admin'
        )
    );

-- Authors can delete own drafts
CREATE POLICY "Authors can delete own drafts"
    ON public.knowledge_articles FOR DELETE TO authenticated
    USING (author_id = auth.uid() AND status = 'draft');

-- hr_admin can delete any article
CREATE POLICY "HR admin can delete any article"
    ON public.knowledge_articles FOR DELETE TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'hr_admin'
        )
    );

-- ============================================
-- SECTION 6: Storage bucket for thumbnails
-- ============================================
INSERT INTO storage.buckets (id, name, public) VALUES ('knowledge-thumbnails', 'knowledge-thumbnails', true)
ON CONFLICT DO NOTHING;

CREATE POLICY "Authenticated can upload knowledge thumbnails"
    ON storage.objects FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'knowledge-thumbnails');

CREATE POLICY "Anyone can view knowledge thumbnails"
    ON storage.objects FOR SELECT TO authenticated
    USING (bucket_id = 'knowledge-thumbnails');

CREATE POLICY "Users can delete own knowledge thumbnails"
    ON storage.objects FOR DELETE TO authenticated
    USING (bucket_id = 'knowledge-thumbnails' AND (storage.foldername(name))[1] = auth.uid()::TEXT);
