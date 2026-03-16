-- ============================================
-- Migration 00007: Quiz Engine, Evidence Uploads,
-- Notifications, Onboarding Templates, Comments
-- ============================================

-- ============================================
-- SECTION 1: NEW ENUM TYPES
-- ============================================

CREATE TYPE question_type AS ENUM ('multiple_choice', 'true_false');

CREATE TYPE notification_type AS ENUM (
    'assignment_new',
    'assignment_overdue',
    'quiz_completed',
    'quiz_graded',
    'submission_pending',
    'submission_approved',
    'submission_rejected',
    'deadline_reminder',
    'comment_new',
    'onboarding_assigned',
    'meeting_scheduled',
    'general'
);

CREATE TYPE evidence_status AS ENUM ('pending', 'approved', 'rejected');

-- Add 'not_required' to existing assignment_status enum
ALTER TYPE assignment_status ADD VALUE IF NOT EXISTS 'not_required';

-- ============================================
-- SECTION 2: QUIZ / ASSESSMENT ENGINE
-- ============================================

-- Quiz definition (one per assessment module)
CREATE TABLE public.quizzes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    module_id UUID NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    pass_score_percentage INT NOT NULL DEFAULT 80
        CHECK (pass_score_percentage >= 0 AND pass_score_percentage <= 100),
    max_attempts INT DEFAULT NULL,
    time_limit_minutes INT DEFAULT NULL,
    shuffle_questions BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(module_id)
);
CREATE INDEX idx_quizzes_module ON public.quizzes(module_id);

-- Questions within a quiz
CREATE TABLE public.quiz_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
    question_type question_type NOT NULL DEFAULT 'multiple_choice',
    question_text TEXT NOT NULL,
    explanation TEXT,
    points INT NOT NULL DEFAULT 1 CHECK (points > 0),
    sequence INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_quiz_questions_quiz ON public.quiz_questions(quiz_id);
CREATE INDEX idx_quiz_questions_sequence ON public.quiz_questions(quiz_id, sequence);

-- Answer options per question
CREATE TABLE public.quiz_options (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    question_id UUID NOT NULL REFERENCES public.quiz_questions(id) ON DELETE CASCADE,
    option_text TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT false,
    sequence INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_quiz_options_question ON public.quiz_options(question_id);

-- Quiz attempts (each time employee takes quiz)
CREATE TABLE public.quiz_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    assignment_id UUID REFERENCES public.assignments(id) ON DELETE SET NULL,
    score_earned INT NOT NULL DEFAULT 0,
    score_total INT NOT NULL DEFAULT 0,
    score_percentage NUMERIC(5,2) NOT NULL DEFAULT 0
        CHECK (score_percentage >= 0 AND score_percentage <= 100),
    passed BOOLEAN NOT NULL DEFAULT false,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    time_spent_seconds INT DEFAULT 0,
    attempt_number INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_quiz_attempts_quiz ON public.quiz_attempts(quiz_id);
CREATE INDEX idx_quiz_attempts_user ON public.quiz_attempts(user_id);
CREATE INDEX idx_quiz_attempts_assignment ON public.quiz_attempts(assignment_id);
CREATE INDEX idx_quiz_attempts_user_quiz ON public.quiz_attempts(user_id, quiz_id);

-- Individual answer responses per attempt
CREATE TABLE public.quiz_responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    attempt_id UUID NOT NULL REFERENCES public.quiz_attempts(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES public.quiz_questions(id) ON DELETE CASCADE,
    selected_option_id UUID REFERENCES public.quiz_options(id) ON DELETE SET NULL,
    is_correct BOOLEAN NOT NULL DEFAULT false,
    answered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(attempt_id, question_id)
);
CREATE INDEX idx_quiz_responses_attempt ON public.quiz_responses(attempt_id);

-- ============================================
-- SECTION 3: EVIDENCE UPLOADS
-- ============================================

CREATE TABLE public.evidence_uploads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    assignment_id UUID REFERENCES public.assignments(id) ON DELETE SET NULL,
    quiz_attempt_id UUID REFERENCES public.quiz_attempts(id) ON DELETE SET NULL,
    file_name TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_size_bytes BIGINT DEFAULT 0,
    description TEXT,
    status evidence_status NOT NULL DEFAULT 'pending',
    reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    review_comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_evidence_user ON public.evidence_uploads(user_id);
CREATE INDEX idx_evidence_assignment ON public.evidence_uploads(assignment_id);
CREATE INDEX idx_evidence_status ON public.evidence_uploads(status);

-- ============================================
-- SECTION 4: NOTIFICATIONS
-- ============================================

CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    type notification_type NOT NULL DEFAULT 'general',
    title TEXT NOT NULL,
    message TEXT,
    is_read BOOLEAN NOT NULL DEFAULT false,
    read_at TIMESTAMPTZ,
    related_entity_type TEXT,
    related_entity_id UUID,
    action_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_notifications_recipient ON public.notifications(recipient_id);
CREATE INDEX idx_notifications_recipient_unread ON public.notifications(recipient_id, is_read) WHERE is_read = false;
CREATE INDEX idx_notifications_created ON public.notifications(created_at DESC);

-- ============================================
-- SECTION 5: ONBOARDING TEMPLATES
-- ============================================

CREATE TABLE public.onboarding_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    job_title TEXT NOT NULL,
    department TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_onboarding_templates_job_title ON public.onboarding_templates(job_title);
CREATE INDEX idx_onboarding_templates_active ON public.onboarding_templates(is_active) WHERE is_active = true;

CREATE TABLE public.onboarding_template_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_id UUID NOT NULL REFERENCES public.onboarding_templates(id) ON DELETE CASCADE,
    content_type assignment_content_type NOT NULL,
    content_id UUID NOT NULL,
    is_required BOOLEAN NOT NULL DEFAULT true,
    due_days_offset INT DEFAULT 30,
    sequence INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(template_id, content_type, content_id)
);
CREATE INDEX idx_template_items_template ON public.onboarding_template_items(template_id);

-- ============================================
-- SECTION 6: COMMENTS / FEEDBACK
-- ============================================

CREATE TABLE public.comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    parent_type TEXT NOT NULL CHECK (parent_type IN ('assignment', 'ojt_submission', 'quiz_attempt', 'evidence')),
    parent_id UUID NOT NULL,
    body TEXT NOT NULL,
    reply_to_id UUID REFERENCES public.comments(id) ON DELETE SET NULL,
    is_edited BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_comments_parent ON public.comments(parent_type, parent_id);
CREATE INDEX idx_comments_author ON public.comments(author_id);
CREATE INDEX idx_comments_created ON public.comments(created_at DESC);

-- ============================================
-- SECTION 7: TRIGGERS
-- ============================================

CREATE TRIGGER tr_quizzes_updated
    BEFORE UPDATE ON public.quizzes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER tr_quiz_questions_updated
    BEFORE UPDATE ON public.quiz_questions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER tr_evidence_uploads_updated
    BEFORE UPDATE ON public.evidence_uploads
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER tr_onboarding_templates_updated
    BEFORE UPDATE ON public.onboarding_templates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER tr_comments_updated
    BEFORE UPDATE ON public.comments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- SECTION 8: ROW LEVEL SECURITY
-- ============================================

-- Quizzes
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Quizzes viewable by authenticated"
    ON public.quizzes FOR SELECT TO authenticated
    USING (true);

CREATE POLICY "Managers create quizzes"
    ON public.quizzes FOR INSERT TO authenticated
    WITH CHECK (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

CREATE POLICY "Managers update quizzes"
    ON public.quizzes FOR UPDATE TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

CREATE POLICY "Managers delete quizzes"
    ON public.quizzes FOR DELETE TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

-- Quiz Questions
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Quiz questions viewable by authenticated"
    ON public.quiz_questions FOR SELECT TO authenticated
    USING (true);

CREATE POLICY "Managers manage quiz questions insert"
    ON public.quiz_questions FOR INSERT TO authenticated
    WITH CHECK (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

CREATE POLICY "Managers manage quiz questions update"
    ON public.quiz_questions FOR UPDATE TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

CREATE POLICY "Managers manage quiz questions delete"
    ON public.quiz_questions FOR DELETE TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

-- Quiz Options
ALTER TABLE public.quiz_options ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Quiz options viewable by authenticated"
    ON public.quiz_options FOR SELECT TO authenticated
    USING (true);

CREATE POLICY "Managers manage quiz options insert"
    ON public.quiz_options FOR INSERT TO authenticated
    WITH CHECK (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

CREATE POLICY "Managers manage quiz options update"
    ON public.quiz_options FOR UPDATE TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

CREATE POLICY "Managers manage quiz options delete"
    ON public.quiz_options FOR DELETE TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

-- Quiz Attempts
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View own or team quiz attempts"
    ON public.quiz_attempts FOR SELECT TO authenticated
    USING (
        user_id = auth.uid()
        OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

CREATE POLICY "Employees create own quiz attempts"
    ON public.quiz_attempts FOR INSERT TO authenticated
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "Update own quiz attempts"
    ON public.quiz_attempts FOR UPDATE TO authenticated
    USING (user_id = auth.uid());

-- Quiz Responses
ALTER TABLE public.quiz_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View own or team quiz responses"
    ON public.quiz_responses FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.quiz_attempts qa
            WHERE qa.id = quiz_responses.attempt_id
            AND (
                qa.user_id = auth.uid()
                OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
            )
        )
    );

CREATE POLICY "Employees create own quiz responses"
    ON public.quiz_responses FOR INSERT TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.quiz_attempts qa
            WHERE qa.id = quiz_responses.attempt_id
            AND qa.user_id = auth.uid()
        )
    );

-- Evidence Uploads
ALTER TABLE public.evidence_uploads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View own or team evidence"
    ON public.evidence_uploads FOR SELECT TO authenticated
    USING (
        user_id = auth.uid()
        OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

CREATE POLICY "Employees upload evidence"
    ON public.evidence_uploads FOR INSERT TO authenticated
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "Employees update own pending evidence"
    ON public.evidence_uploads FOR UPDATE TO authenticated
    USING (
        user_id = auth.uid() AND status = 'pending'
    );

CREATE POLICY "Managers review evidence"
    ON public.evidence_uploads FOR UPDATE TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

CREATE POLICY "Employees delete own pending evidence"
    ON public.evidence_uploads FOR DELETE TO authenticated
    USING (user_id = auth.uid() AND status = 'pending');

-- Notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View own notifications"
    ON public.notifications FOR SELECT TO authenticated
    USING (recipient_id = auth.uid());

CREATE POLICY "Create notifications"
    ON public.notifications FOR INSERT TO authenticated
    WITH CHECK (true);

CREATE POLICY "Mark own notifications as read"
    ON public.notifications FOR UPDATE TO authenticated
    USING (recipient_id = auth.uid());

CREATE POLICY "Delete own notifications"
    ON public.notifications FOR DELETE TO authenticated
    USING (recipient_id = auth.uid());

-- Onboarding Templates
ALTER TABLE public.onboarding_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Templates viewable by managers and admins"
    ON public.onboarding_templates FOR SELECT TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

CREATE POLICY "Managers create templates"
    ON public.onboarding_templates FOR INSERT TO authenticated
    WITH CHECK (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

CREATE POLICY "Managers update templates"
    ON public.onboarding_templates FOR UPDATE TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

CREATE POLICY "Managers delete templates"
    ON public.onboarding_templates FOR DELETE TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

-- Onboarding Template Items
ALTER TABLE public.onboarding_template_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Template items viewable by managers and admins"
    ON public.onboarding_template_items FOR SELECT TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

CREATE POLICY "Managers manage template items insert"
    ON public.onboarding_template_items FOR INSERT TO authenticated
    WITH CHECK (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

CREATE POLICY "Managers manage template items update"
    ON public.onboarding_template_items FOR UPDATE TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

CREATE POLICY "Managers manage template items delete"
    ON public.onboarding_template_items FOR DELETE TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
    );

-- Comments
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View related comments"
    ON public.comments FOR SELECT TO authenticated
    USING (
        author_id = auth.uid()
        OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
        OR (
            parent_type = 'assignment'
            AND EXISTS (
                SELECT 1 FROM public.assignments a
                WHERE a.id = comments.parent_id
                AND (a.employee_id = auth.uid() OR a.manager_id = auth.uid())
            )
        )
    );

CREATE POLICY "Authenticated users create comments"
    ON public.comments FOR INSERT TO authenticated
    WITH CHECK (author_id = auth.uid());

CREATE POLICY "Authors edit own comments"
    ON public.comments FOR UPDATE TO authenticated
    USING (author_id = auth.uid());

CREATE POLICY "Authors delete own comments"
    ON public.comments FOR DELETE TO authenticated
    USING (author_id = auth.uid());

-- ============================================
-- SECTION 9: STORAGE BUCKET FOR EVIDENCE
-- ============================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('evidence', 'evidence', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Users upload own evidence files"
    ON storage.objects FOR INSERT TO authenticated
    WITH CHECK (
        bucket_id = 'evidence'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "View own or managed evidence files"
    ON storage.objects FOR SELECT TO authenticated
    USING (
        bucket_id = 'evidence'
        AND (
            (storage.foldername(name))[1] = auth.uid()::text
            OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'hr_admin'))
        )
    );

CREATE POLICY "Delete own evidence files"
    ON storage.objects FOR DELETE TO authenticated
    USING (
        bucket_id = 'evidence'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );
