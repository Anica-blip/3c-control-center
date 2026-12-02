-- Rollback for 20261202100101_brand_font_hq_fonts.sql
-- Removes the six HQ rows and puts the four old rows back exactly as read on 2 Dec 2026 (ids 1-4, Google Fonts links).

BEGIN;

DELETE FROM public.brand_font WHERE name IN ('Akzidenz-Grotesk','Open Sauce','Alatsi','Poppins','Bebas Neue Cyrillic','Trebuchet MS');

INSERT INTO public.brand_font (id, name, type, file_path, created_by, is_active, created_at, updated_at) VALUES
  (1, 'Livvic Title',              'Primary',   'https://fonts.googleapis.com/css2?family=Livvic+Title:wght@300;400;500;600;700&display=swap',              NULL, true, '2025-09-06 21:44:55.048679+00', '2025-09-11 15:40:28.929946+00'),
  (2, 'Agrandir Narrow Subtitle',  'Secondary', 'https://fonts.googleapis.com/css2?family=Agrandir+Narrow+Subtitle:wght@300;400;500;600;700&display=swap',  NULL, true, '2025-09-11 15:35:36.082857+00', '2025-09-11 15:41:40.347331+00'),
  (3, 'Nourd   ',                  'Heading',   'https://fonts.googleapis.com/css2?family=Nourd:wght@300;400;500;600;700&display=swap',                      NULL, true, '2025-09-11 15:37:42.47057+00',  '2025-09-11 15:40:57.035307+00'),
  (4, 'Klein    Body',             'Body',      'https://fonts.googleapis.com/css2?family=Klein+Body:wght@300;400;500;600;700&display=swap',                 NULL, true, '2025-09-11 15:39:13.026197+00', '2025-09-11 15:41:51.591616+00');

COMMIT;
