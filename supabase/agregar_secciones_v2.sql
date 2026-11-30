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

-- Retos predeterminados
INSERT INTO public.retos (titulo, descripcion, orden) VALUES
  ('Cocinar algo nuevo juntos', 'Elegir una receta que nunca hayan hecho y prepararla juntos.', 1),
  ('Escribirse una carta a mano', 'Sentarse cada uno por su lado, escribir una carta de verdad y entregársela al otro.', 2),
  ('Ver el amanecer juntos', 'Madrugar y ver salir el sol abrazados.', 3),
  ('Noche de películas sin celular', 'Elegir 2 películas, hacer palomitas y cero pantallas extras.', 4),
  ('Paseo sin destino', 'Salir a caminar sin rumbo fijo y ver a dónde los lleva.', 5),
  ('Foto recreada', 'Buscar una foto vieja de los dos y recrearla lo más parecido posible.', 6),
  ('Día de hacer lo que el otro quiera', 'Un día completo donde uno decide todo y el otro acepta todo.', 7),
  ('Clase o taller juntos', 'Ir a un taller de cerámica, cocina, baile o lo que sea, pero juntos.', 8),
  ('Escribir 5 cosas que aman del otro', 'Cada uno escribe 5 razones y las leen en voz alta.', 9),
  ('Picnic sorpresa', 'Uno organiza un picnic sin que el otro sepa dónde ni cuándo.', 10),
  ('Noche de juegos de mesa', 'Elegir juegos de mesa o cartas y competir sanamente.', 11),
  ('Bailar una canción lenta en casa', 'Poner una canción romántica y bailar como si nadie viera.', 12)
ON CONFLICT DO NOTHING;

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

-- Preguntas predeterminadas
INSERT INTO public.comparador (pregunta, orden) VALUES
  ('Pizza favorita', 1),
  ('Canción que nos representa', 2),
  ('Peor hábito del otro', 3),
  ('Primera impresión del otro', 4),
  ('Película que siempre repetimos', 5),
  ('Comida favorita del otro', 6),
  ('Miedo más tonto', 7),
  ('Lugar soñado para viajar juntos', 8),
  ('Qué es lo que más te gusta del otro', 9),
  ('Color favorito del otro', 10),
  ('Algo que el otro hace sin darse cuenta', 11),
  ('Fecha más especial de los dos', 12)
ON CONFLICT DO NOTHING;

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

-- Logros predeterminados (todos bloqueados, el admin desbloquea cuando se cumplen)
INSERT INTO public.logros (titulo, descripcion, icono, orden) VALUES
  ('Primer día juntos', 'El día que todo comenzó.', '❤️', 1),
  ('100 días juntos', 'Un centenar de días de amor.', '💯', 2),
  ('6 meses juntos', 'Medio año que se pasó volando.', '🌟', 3),
  ('1 año juntos', '¡Un año completo de nosotros!', '🏆', 4),
  ('Primer viaje juntos', 'La primera aventura lejos de casa.', '✈️', 5),
  ('Primera pelea sobrevivida', 'Demostramos que somos más fuertes.', '💪', 6),
  ('Primer baile juntos', 'Esa canción que nos unió más.', '🎵', 7),
  ('Primer regalo sorpresa', 'Un detalle que no se esperaba.', '🎁', 8),
  ('Cocinaron juntos', 'Primer plato hecho en equipo.', '🍕', 9),
  ('Foto perfecta', 'Esa foto que guardamos para siempre.', '📸', 10),
  ('Noche de películas épica', 'Maratón que valió cada segundo.', '🎬', 11),
  ('Primer "te amo"', 'Tres palabras que lo cambiaron todo.', '💍', 12),
  ('Adoptaron una mascota', 'Un nuevo miembro en la familia.', '🐾', 13),
  ('Lloraron juntos', 'De risa o de emoción, pero juntos.', '🥺', 14),
  ('Cumpleaños celebrado', 'Un cumpleaños que festejamos juntos.', '🎂', 15),
  ('Hicieron un reto juntos', 'Completaron su primer desafío de pareja.', '⚡', 16),
  ('Primer concierto juntos', 'Música en vivo, recuerdos de por vida.', '🎤', 17),
  ('Vieron un amanecer juntos', 'Madrugar nunca valió tanto la pena.', '🌅', 18)
ON CONFLICT DO NOTHING;
