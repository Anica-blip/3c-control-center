-- 20261202100101_brand_font_hq_fonts.sql
-- Replaces the four old brand_font rows (ids 1-4, Google Fonts links) with the HQ fonts (Chef's decision, 2 Dec 2026).
-- file_path holds a font file kept in the repo (/static/fonts/...) or NULL (title only: paid or system font).
-- Data only: no table, column or rule changes.

BEGIN;

DELETE FROM public.brand_font WHERE id IN (1, 2, 3, 4);

INSERT INTO public.brand_font (name, type, file_path, created_by, is_active) VALUES
  ('Akzidenz-Grotesk',    'Title, all four sets',                                        NULL, NULL, true),
  ('Open Sauce',          'Writing sub-heading and body; Video secondary body',          '/static/fonts/open-sauce-sans-latin-400-normal.woff', NULL, true),
  ('Alatsi',              'Content sub-heading',                                         '/static/fonts/alatsi-latin-400-normal.woff2', NULL, true),
  ('Poppins',             'Content body; Video primary body',                            '/static/fonts/poppins-latin-400-normal.woff2', NULL, true),
  ('Bebas Neue Cyrillic', 'Video primary sub-heading',                                   '/static/fonts/bebas-neue-latin-400-normal.woff2', NULL, true),
  ('Trebuchet MS',        'Video secondary sub-heading',                                 NULL, NULL, true);

COMMIT;
