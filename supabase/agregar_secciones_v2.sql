-- ============================================================
-- Retos de pareja
-- ============================================================
CREATE TABLE IF NOT EXISTS public.retos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  descripcion text DEFAULT '',
  completado boolean DEFAULT false,
  fecha_completado timestamptz,
  orden int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.retos ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='retos' AND policyname='lectura publica retos') THEN
    CREATE POLICY "lectura publica retos" ON public.retos FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='retos' AND policyname='escritura auth retos') THEN
    CREATE POLICY "escritura auth retos" ON public.retos FOR ALL USING (auth.role()='authenticated');
  END IF;
END $$;

-- ============================================================
-- Álbum de voces
-- ============================================================
CREATE TABLE IF NOT EXISTS public.voces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  audio_url text NOT NULL,
  duracion int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.voces ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='voces' AND policyname='lectura publica voces') THEN
    CREATE POLICY "lectura publica voces" ON public.voces FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='voces' AND policyname='escritura auth voces') THEN
    CREATE POLICY "escritura auth voces" ON public.voces FOR ALL USING (auth.role()='authenticated');
  END IF;
END $$;

INSERT INTO storage.buckets (id, name, public)
VALUES ('voces-audios','voces-audios', true)
ON CONFLICT (id) DO NOTHING;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='objects' AND policyname='voces audios read') THEN
    CREATE POLICY "voces audios read" ON storage.objects FOR SELECT USING (bucket_id='voces-audios');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='objects' AND policyname='voces audios write') THEN
    CREATE POLICY "voces audios write" ON storage.objects FOR INSERT WITH CHECK (bucket_id='voces-audios' AND auth.role()='authenticated');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='objects' AND policyname='voces audios delete') THEN
    CREATE POLICY "voces audios delete" ON storage.objects FOR DELETE USING (bucket_id='voces-audios' AND auth.role()='authenticated');
  END IF;
END $$;

-- ============================================================
-- Películas / Series
-- ============================================================
CREATE TABLE IF NOT EXISTS public.pelis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  tipo text NOT NULL DEFAULT 'pelicula', -- 'pelicula' | 'serie'
  poster_url text,
  rating_el int, -- 1-5
  rating_ella int, -- 1-5
  comentario text DEFAULT '',
  vista boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.pelis ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='pelis' AND policyname='lectura publica pelis') THEN
    CREATE POLICY "lectura publica pelis" ON public.pelis FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='pelis' AND policyname='escritura auth pelis') THEN
    CREATE POLICY "escritura auth pelis" ON public.pelis FOR ALL USING (auth.role()='authenticated');
  END IF;
END $$;

INSERT INTO storage.buckets (id, name, public)
VALUES ('pelis-posters','pelis-posters', true)
ON CONFLICT (id) DO NOTHING;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='objects' AND policyname='pelis posters read') THEN
    CREATE POLICY "pelis posters read" ON storage.objects FOR SELECT USING (bucket_id='pelis-posters');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='objects' AND policyname='pelis posters write') THEN
    CREATE POLICY "pelis posters write" ON storage.objects FOR INSERT WITH CHECK (bucket_id='pelis-posters' AND auth.role()='authenticated');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='objects' AND policyname='pelis posters delete') THEN
    CREATE POLICY "pelis posters delete" ON storage.objects FOR DELETE USING (bucket_id='pelis-posters' AND auth.role()='authenticated');
  END IF;
END $$;

-- ============================================================
-- Muro de post-its
-- ============================================================
CREATE TABLE IF NOT EXISTS public.postits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  texto text NOT NULL,
  color text NOT NULL DEFAULT '#fef08a', -- amarillo por defecto
  pos_x float DEFAULT 0,
  pos_y float DEFAULT 0,
  autor text DEFAULT '',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.postits ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='postits' AND policyname='lectura publica postits') THEN
    CREATE POLICY "lectura publica postits" ON public.postits FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='postits' AND policyname='escritura auth postits') THEN
    CREATE POLICY "escritura auth postits" ON public.postits FOR ALL USING (auth.role()='authenticated');
  END IF;
END $$;

-- ============================================================
-- Comparador Él vs Ella
-- ============================================================
CREATE TABLE IF NOT EXISTS public.comparador (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pregunta text NOT NULL,
  respuesta_el text DEFAULT '',
  respuesta_ella text DEFAULT '',
  revelado boolean DEFAULT false,
  orden int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.comparador ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='comparador' AND policyname='lectura publica comparador') THEN
    CREATE POLICY "lectura publica comparador" ON public.comparador FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='comparador' AND policyname='escritura auth comparador') THEN
    CREATE POLICY "escritura auth comparador" ON public.comparador FOR ALL USING (auth.role()='authenticated');
  END IF;
END $$;

-- ============================================================
-- Logros desbloqueados
-- ============================================================
CREATE TABLE IF NOT EXISTS public.logros (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  descripcion text DEFAULT '',
  icono text DEFAULT '🏆',
  desbloqueado boolean DEFAULT false,
  fecha_desbloqueo timestamptz,
  orden int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.logros ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='logros' AND policyname='lectura publica logros') THEN
    CREATE POLICY "lectura publica logros" ON public.logros FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='logros' AND policyname='escritura auth logros') THEN
    CREATE POLICY "escritura auth logros" ON public.logros FOR ALL USING (auth.role()='authenticated');
  END IF;
END $$;
