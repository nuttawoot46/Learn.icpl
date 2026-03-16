-- EduPulse LMS - Row Level Security Policies

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ojt_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Profiles viewable by authenticated" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- TRAINING TRACKS
CREATE POLICY "Tracks viewable by authenticated" ON public.training_tracks FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers create tracks" ON public.training_tracks FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'manager'));
CREATE POLICY "Managers update tracks" ON public.training_tracks FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'manager'));

-- MODULES
CREATE POLICY "Published modules viewable" ON public.modules FOR SELECT TO authenticated
  USING (status = 'published' OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'manager'));
CREATE POLICY "Managers create modules" ON public.modules FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'manager'));
CREATE POLICY "Managers update modules" ON public.modules FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'manager'));

-- RESOURCES
CREATE POLICY "Resources viewable by authenticated" ON public.resources FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers manage resources" ON public.resources FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'manager'));

-- USER PROGRESS
CREATE POLICY "View own or team progress" ON public.user_progress FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'manager'));
CREATE POLICY "Upsert own progress" ON public.user_progress FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Update own progress" ON public.user_progress FOR UPDATE TO authenticated USING (user_id = auth.uid());

-- ASSIGNMENTS
CREATE POLICY "View relevant assignments" ON public.assignments FOR SELECT TO authenticated
  USING (manager_id = auth.uid() OR employee_id = auth.uid());
CREATE POLICY "Managers create assignments" ON public.assignments FOR INSERT TO authenticated
  WITH CHECK (manager_id = auth.uid() AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'manager'));
CREATE POLICY "Managers update assignments" ON public.assignments FOR UPDATE TO authenticated USING (manager_id = auth.uid());

-- OJT SUBMISSIONS
CREATE POLICY "View relevant OJT" ON public.ojt_submissions FOR SELECT TO authenticated
  USING (employee_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'manager'));
CREATE POLICY "Employees create OJT" ON public.ojt_submissions FOR INSERT TO authenticated WITH CHECK (employee_id = auth.uid());
CREATE POLICY "Managers update OJT" ON public.ojt_submissions FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'manager'));

-- MILESTONES
CREATE POLICY "View own milestones" ON public.milestones FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'manager'));
CREATE POLICY "Managers manage milestones" ON public.milestones FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'manager'));

-- ACTIVITY LOG
CREATE POLICY "View own activity" ON public.activity_log FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'manager'));
CREATE POLICY "Insert own activity" ON public.activity_log FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
