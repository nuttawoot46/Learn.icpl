-- EduPulse LMS - Seed Data
-- Run AFTER creating your first user via Microsoft SSO login

-- Training Tracks
INSERT INTO public.training_tracks (id, title, description, type, icon, image_url) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'Company Regulations', 'Essential guidelines and legal requirements for all employees. Completing these modules is mandatory to ensure organizational compliance and safety.', 'required', 'gavel', 'https://lh3.googleusercontent.com/aida-public/AB6AXuDPGneAJp9-FalpTAilWV8uxaKAo4NZW7xTz0yHyOK4TsK6K18PM-duS3y49vaZvmDYbO-napW230jdE9MBg8Pf3wxS0Xvdw56BAyUysuXITZPMFB3nebTTE-_p43BMYCtAgmP5ovSe5JMzSdvhok9PyFGfc7Tr6XMrBX23liNAAwwR0jSAzfaPzyQjHFYHvGBLt88fy5bA9UYFSdiYNK-aehy3IsozbNStvr39H8th_gRgDfYT11Sx1dj2zRVZHguePHADY-8mk9s'),
  ('a1000000-0000-0000-0000-000000000002', 'On-the-Job Training', 'Practical hands-on training modules led by managers.', 'optional', 'groups', 'https://lh3.googleusercontent.com/aida-public/AB6AXuCBUA-W8LtndB4Din0fIxf0EVIzh-3vp-qkDxO47SYuOw9zHTgW9nF0S_8pYg9qPjuJQvkICBkZIJWaSLj-MzZe2v6-bbJbkog1qVtovz6EBvkR51pfEao06bYjagVIYdoVBYAdxQf4XSfl2AA2QzImhY4Jyi2hiFoWNWBXaPC_F-_JeaFmOWSbUi80ium04pLLY8NrjE3ETZDwAITbhZWZl2cptc2owxwpbQzkvS4isKuS1g3h4NOaCMhAqDZmU2aifBAhLDFVxaE'),
  ('a1000000-0000-0000-0000-000000000003', 'Big Picture', 'Strategy & Mission context for all departments.', 'departmental', 'business_center', 'https://lh3.googleusercontent.com/aida-public/AB6AXuAYDtTGUbxLKNGSmJlz_2ZPnGj0-u4p80wdPddKOYRgNhShQ2TuduLJBzoN5AsEMBM5vWIJc9cjYMvkDvDBOgo9DAIyuSxtWe3aw_b8-q-10xUPF5EkH_o_4y6EjVrwI4FUyPkrxk6TZchl6qX8Oial0CCIaTbcuSNHYmdPJnBne9w9vLbOaMPA4-OCjdkqqGxypJ-lp6WMH_CTM7LWNtp_YsSJRgPqsJrZcc-OZvGWYnOuhquYR6Aco7sVhW_2YmyuQvHD9Jg6iFQ');

-- Modules for Company Regulations track
INSERT INTO public.modules (id, track_id, title, description, type, duration_minutes, sequence, status, learning_objectives) VALUES
  ('b1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'Code of Conduct', 'Essential corporate code of conduct for all employees.', 'video', 15, 1, 'published',
   '["Understand workplace behavior standards", "Learn reporting procedures", "Know consequences of violations"]'::jsonb),
  ('b1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000001', 'Workplace Safety', 'Comprehensive OSHA standards and hazard identification.', 'interactive', 20, 2, 'published',
   '["Identify 15+ common workshop fire hazards", "Master ergonomic lifting techniques", "Understand emergency exit protocols", "PPE inspection and maintenance basics"]'::jsonb),
  ('b1000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000001', 'Data Privacy & GDPR', 'Data privacy essentials and GDPR compliance.', 'video', 10, 3, 'published',
   '["Understand PII definition", "Recognize GDPR and CCPA requirements", "Learn practical data protection steps"]'::jsonb),
  ('b1000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000001', 'Anti-Harassment Training', 'Anti-harassment policies and reporting.', 'video', 25, 4, 'published',
   '["Recognize harassment types", "Know reporting channels", "Understand bystander intervention"]'::jsonb);

-- Modules for OJT track
INSERT INTO public.modules (id, track_id, title, description, type, duration_minutes, sequence, status) VALUES
  ('b1000000-0000-0000-0000-000000000005', 'a1000000-0000-0000-0000-000000000002', 'Team Onboarding Process', 'Practical onboarding for new team members.', 'interactive', 30, 1, 'published'),
  ('b1000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000002', 'Tools & Systems Setup', 'Setting up development tools and systems.', 'interactive', 45, 2, 'published');

-- Modules for Big Picture track
INSERT INTO public.modules (id, track_id, title, description, type, duration_minutes, sequence, status) VALUES
  ('b1000000-0000-0000-0000-000000000007', 'a1000000-0000-0000-0000-000000000003', 'Company Mission & Values', 'Understanding our strategic direction.', 'video', 15, 1, 'published'),
  ('b1000000-0000-0000-0000-000000000008', 'a1000000-0000-0000-0000-000000000003', 'Department Strategy Overview', 'How your department fits the big picture.', 'video', 20, 2, 'published');

-- Resources for Workplace Safety module
INSERT INTO public.resources (module_id, title, file_type, file_url, file_size_bytes) VALUES
  ('b1000000-0000-0000-0000-000000000002', 'Safety_Manual_2024.pdf', 'pdf', '#', 2516582),
  ('b1000000-0000-0000-0000-000000000002', 'Emergency_Contacts.docx', 'docx', '#', 1153434),
  ('b1000000-0000-0000-0000-000000000002', 'Hazard_Checklist.xlsx', 'xlsx', '#', 862208);

-- Resources for Data Privacy module
INSERT INTO public.resources (module_id, title, file_type, file_url, file_size_bytes) VALUES
  ('b1000000-0000-0000-0000-000000000003', 'Privacy_Policy.pdf', 'pdf', '#', 2516582),
  ('b1000000-0000-0000-0000-000000000003', 'Quick_Guide.docx', 'docx', '#', 1153434),
  ('b1000000-0000-0000-0000-000000000003', 'Audit_Checklist.xlsx', 'xlsx', '#', 860160);
