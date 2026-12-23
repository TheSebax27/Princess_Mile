-- ============================================================
-- Comentarios/respuestas en las cartas (Mensajes)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.comentarios_mensaje (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mensaje_id uuid NOT NULL REFERENCES public.mensajes(id) ON DELETE CASCADE,
  autor text NOT NULL,
  texto text NOT NULL,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.comentarios_mensaje ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='comentarios_mensaje' AND policyname='lectura publica comentarios_mensaje') THEN
    CREATE POLICY "lectura publica comentarios_mensaje" ON public.comentarios_mensaje FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='comentarios_mensaje' AND policyname='escritura auth comentarios_mensaje') THEN
    CREATE POLICY "escritura auth comentarios_mensaje" ON public.comentarios_mensaje FOR ALL USING (auth.role()='authenticated');
  END IF;
END $$;
