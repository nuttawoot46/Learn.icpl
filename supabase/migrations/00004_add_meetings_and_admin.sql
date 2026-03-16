-- EduPulse LMS - Add Meetings, OJT Bookings & HR Admin role
-- Run this in Supabase SQL Editor

-- Add hr_admin to user_role enum
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'hr_admin';

-- ============================================
-- MEETINGS (Journey 2: One-on-One Meetings)
-- ============================================
CREATE TABLE public.meetings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    manager_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    employee_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    meeting_type TEXT NOT NULL CHECK (meeting_type IN ('30_day', '60_day', '90_day')),
    title TEXT NOT NULL,
    description TEXT,
    scheduled_date TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    notes TEXT,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_meetings_manager ON public.meetings(manager_id);
CREATE INDEX idx_meetings_employee ON public.meetings(employee_id);
CREATE INDEX idx_meetings_status ON public.meetings(status);

-- ============================================
-- OJT BOOKINGS
-- ============================================
CREATE TABLE public.ojt_bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    manager_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    module_id UUID REFERENCES public.modules(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    preferred_date TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
    confirmed_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_ojt_bookings_employee ON public.ojt_bookings(employee_id);
CREATE INDEX idx_ojt_bookings_manager ON public.ojt_bookings(manager_id);
CREATE INDEX idx_ojt_bookings_status ON public.ojt_bookings(status);

-- Triggers for updated_at
CREATE TRIGGER tr_meetings_updated BEFORE UPDATE ON public.meetings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER tr_ojt_bookings_updated BEFORE UPDATE ON public.ojt_bookings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- RLS Policies for meetings
-- ============================================
ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own meetings"
    ON public.meetings FOR SELECT
    USING (auth.uid() = manager_id OR auth.uid() = employee_id);

CREATE POLICY "Managers can insert meetings"
    ON public.meetings FOR INSERT
    WITH CHECK (auth.uid() = manager_id);

CREATE POLICY "Managers can update their meetings"
    ON public.meetings FOR UPDATE
    USING (auth.uid() = manager_id);

-- ============================================
-- RLS Policies for ojt_bookings
-- ============================================
ALTER TABLE public.ojt_bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own bookings"
    ON public.ojt_bookings FOR SELECT
    USING (auth.uid() = employee_id OR auth.uid() = manager_id);

CREATE POLICY "Employees can insert bookings"
    ON public.ojt_bookings FOR INSERT
    WITH CHECK (auth.uid() = employee_id);

CREATE POLICY "Managers can update bookings"
    ON public.ojt_bookings FOR UPDATE
    USING (auth.uid() = manager_id);

CREATE POLICY "Employees can update their own bookings"
    ON public.ojt_bookings FOR UPDATE
    USING (auth.uid() = employee_id);
