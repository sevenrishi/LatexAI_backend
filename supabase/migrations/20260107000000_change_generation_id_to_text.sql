-- Migration: Change generations id and foreign keys from uuid to text to allow custom prefixes (e.g. res-)
-- Handles RLS policy and foreign key dependencies cleanly

-- 1. Drop the RLS policy that references generations.id and compile_attempts.generation_id
DROP POLICY IF EXISTS "Users can view compile attempts for their generations" ON public.compile_attempts;

-- 2. Drop foreign key constraints
ALTER TABLE public.compile_attempts DROP CONSTRAINT IF EXISTS compile_attempts_generation_id_fkey;
ALTER TABLE public.ai_usage DROP CONSTRAINT IF EXISTS ai_usage_generation_id_fkey;
ALTER TABLE public.generations DROP CONSTRAINT IF EXISTS generations_source_generation_id_fkey;

-- 3. Drop gen_random_uuid() default on generations.id
ALTER TABLE public.generations ALTER COLUMN id DROP DEFAULT;

-- 4. Alter column types from uuid to text
ALTER TABLE public.generations ALTER COLUMN id TYPE text USING id::text;
ALTER TABLE public.generations ALTER COLUMN source_generation_id TYPE text USING source_generation_id::text;
ALTER TABLE public.compile_attempts ALTER COLUMN generation_id TYPE text USING generation_id::text;
ALTER TABLE public.ai_usage ALTER COLUMN generation_id TYPE text USING generation_id::text;

-- 5. Re-add foreign key constraints
ALTER TABLE public.compile_attempts
  ADD CONSTRAINT compile_attempts_generation_id_fkey
  FOREIGN KEY (generation_id) REFERENCES public.generations(id) ON DELETE CASCADE;

ALTER TABLE public.ai_usage
  ADD CONSTRAINT ai_usage_generation_id_fkey
  FOREIGN KEY (generation_id) REFERENCES public.generations(id) ON DELETE SET NULL;

ALTER TABLE public.generations
  ADD CONSTRAINT generations_source_generation_id_fkey
  FOREIGN KEY (source_generation_id) REFERENCES public.generations(id) ON DELETE SET NULL;

-- 6. Re-create the RLS policy on compile_attempts
CREATE POLICY "Users can view compile attempts for their generations"
  ON public.compile_attempts
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.generations
      WHERE generations.id = compile_attempts.generation_id
        AND generations.user_id = auth.uid()
    )
  );
