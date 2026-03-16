-- Add "On The Job Training Indept." track
INSERT INTO public.training_tracks (id, title, description, type, icon, image_url) VALUES
  ('a1000000-0000-0000-0000-000000000004',
   'On The Job Training Indept.',
   'In-depth hands-on training with specialized mentoring and advanced practical exercises for each department.',
   'departmental',
   'engineering',
   'https://lh3.googleusercontent.com/aida-public/AB6AXuCBUA-W8LtndB4Din0fIxf0EVIzh-3vp-qkDxO47SYuOw9zHTgW9nF0S_8pYg9qPjuJQvkICBkZIJWaSLj-MzZe2v6-bbJbkog1qVtovz6EBvkR51pfEao06bYjagVIYdoVBYAdxQf4XSfl2AA2QzImhY4Jyi2hiFoWNWBXaPC_F-_JeaFmOWSbUi80ium04pLLY8NrjE3ETZDwAITbhZWZl2cptc2owxwpbQzkvS4isKuS1g3h4NOaCMhAqDZmU2aifBAhLDFVxaE')
ON CONFLICT (id) DO NOTHING;
