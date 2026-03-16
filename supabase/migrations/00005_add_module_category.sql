-- Add category column to modules for OJT sub-types (department / indept)
ALTER TABLE public.modules ADD COLUMN category TEXT;

-- Update existing OJT modules with categories
UPDATE public.modules
SET category = 'department'
WHERE id = 'b1000000-0000-0000-0000-000000000005';

UPDATE public.modules
SET category = 'indept'
WHERE id = 'b1000000-0000-0000-0000-000000000006';
