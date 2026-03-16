-- Module Timeline Milestones
-- Manager defines these when creating training modules

CREATE TABLE public.module_milestones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    module_id UUID NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    due_date DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'overdue')),
    completed_at TIMESTAMPTZ,
    sequence INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_module_milestones_module ON public.module_milestones(module_id);
CREATE INDEX idx_module_milestones_status ON public.module_milestones(status);

CREATE TRIGGER tr_module_milestones_updated BEFORE UPDATE ON public.module_milestones FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS
ALTER TABLE public.module_milestones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view module milestones"
    ON public.module_milestones FOR SELECT
    USING (true);

CREATE POLICY "Managers can insert module milestones"
    ON public.module_milestones FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.modules m
            WHERE m.id = module_milestones.module_id
            AND m.instructor_id = auth.uid()
        )
    );

CREATE POLICY "Managers can update module milestones"
    ON public.module_milestones FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.modules m
            WHERE m.id = module_milestones.module_id
            AND m.instructor_id = auth.uid()
        )
    );

CREATE POLICY "Managers can delete module milestones"
    ON public.module_milestones FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.modules m
            WHERE m.id = module_milestones.module_id
            AND m.instructor_id = auth.uid()
        )
    );
