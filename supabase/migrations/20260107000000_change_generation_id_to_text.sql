-- Migration: Change generations id and foreign keys from uuid to text to allow custom prefixes (e.g. res-)
-- Complies with task: custom resume ID format starting with res-

ALTER TABLE public.compile_attempts DROP CONSTRAINT IF EXISTS compile_attempts_generation_id_fkey;
ALTER TABLE public.ai_usage DROP CONSTRAINT IF EXISTS ai_usage_generation_id_fkey;
ALTER TABLE public.generations DROP CONSTRAINT IF EXISTS generations_source_generation_id_fkey;

ALTER TABLE public.generations ALTER COLUMN id TYPE text;
ALTER TABLE public.generations ALTER COLUMN source_generation_id TYPE text;
ALTER TABLE public.compile_attempts ALTER COLUMN generation_id TYPE text;
ALTER TABLE public.ai_usage ALTER COLUMN generation_id TYPE text;

ALTER TABLE public.compile_attempts
  ADD CONSTRAINT compile_attempts_generation_id_fkey
  FOREIGN KEY (generation_id) REFERENCES public.generations(id) ON DELETE CASCADE;

ALTER TABLE public.ai_usage
  ADD CONSTRAINT ai_usage_generation_id_fkey
  FOREIGN KEY (generation_id) REFERENCES public.generations(id) ON DELETE SET NULL;

ALTER TABLE public.generations
  ADD CONSTRAINT generations_source_generation_id_fkey
  FOREIGN KEY (source_generation_id) REFERENCES public.generations(id) ON DELETE SET NULL;
