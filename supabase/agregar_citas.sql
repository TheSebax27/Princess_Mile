-- ============================================================
-- 100 Citas Juntos
-- ============================================================
CREATE TABLE IF NOT EXISTS public.citas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  numero int NOT NULL,
  titulo text NOT NULL,
  lugar text DEFAULT '',
  descripcion text DEFAULT '',
  fecha date,
  foto_url text,
  completada boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.citas ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='citas' AND policyname='lectura publica citas') THEN
    CREATE POLICY "lectura publica citas" ON public.citas FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='citas' AND policyname='escritura auth citas') THEN
    CREATE POLICY "escritura auth citas" ON public.citas FOR ALL USING (auth.role()='authenticated');
  END IF;
END $$;

-- Las fotos de citas se guardan en el bucket ya existente "galeria-fotos"
-- (carpeta citas/), creado por supabase/schema.sql o el dashboard de Supabase.
-- No requiere bucket ni políticas de storage nuevas.
