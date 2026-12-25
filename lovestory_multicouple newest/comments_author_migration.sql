-- Avvalgi loyiha uchun allaqachon qo'llangan migration. Yangi multicouple_migration.sql bu ustunni ham saqlaydi.
ALTER TABLE public.comments ADD COLUMN IF NOT EXISTS author_name TEXT NOT NULL DEFAULT 'Noma''lum';
