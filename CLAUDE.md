# Princesa Mile

Sitio web privado (regalo/proyecto personal) hecho por Sebastián para Mile. Es una
app de una sola página protegida por código de acceso opcional, con secciones tipo
"cartas", galería de fotos, playlist, línea de tiempo, "quién es ella", planes y un
secreto desbloqueable por fecha.

## Stack

- React 19 + TypeScript + Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`)
- React Router 7 (`BrowserRouter`), `react-hot-toast`, `framer-motion`, `lucide-react`
- Supabase (`@supabase/supabase-js`) como backend de datos (Postgres + RLS)
- Lint: `oxlint` (no ESLint)
- Node "server" propio (sin framework) para servir producción + subir fotos

Comandos (`package.json`):
- `npm run dev` — Vite dev server
- `npm run build` — `tsc -b && vite build`
- `npm run serve` — sirve `dist/` con `server/serve.mjs` (producción, standalone Node)
- `npm run lint` — oxlint

## Modo demo vs Supabase real

`src/lib/supabase.ts` expone `isSupabaseConfigured` (true solo si `VITE_SUPABASE_URL`
y `VITE_SUPABASE_ANON_KEY` están en `.env`). El hook `src/hooks/useSupabaseTable.ts`
es el patrón central: si Supabase no está configurado, o si la tabla devuelve 0 filas,
usa datos de `src/data/demoData.ts` como fallback — así la app nunca se rompe visualmente.

`.env` (no versionado) tiene: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`,
`VITE_ACCESS_CODE` (código opcional de la pantalla de login, vacío = sin candado),
`VITE_SPOTIFY_PLAYLIST_URL`.

## Auth (Supabase Auth real, con roles)

Desde 2026-08-05 ya no es solo un código de acceso: `src/context/AuthContext.tsx` usa
`supabase.auth` (email + contraseña) de verdad. Cada cuenta tiene una fila espejo en la
tabla `usuarios` (`auth_id`, `nombre`, `rol`), con `rol` en `admin` | `editor` |
`visualizador` (ver `supabase/agregar_auth_roles.sql` — hay que correrlo una vez).

- **Registro** (`Login.tsx`, modo "Crear cuenta"): siempre crea al usuario con
  `rol = 'visualizador'`, hardcodeado en `AuthContext.signup()` **y reforzado por RLS**
  (`agregar_auth_roles.sql`: la política de insert exige `rol = 'visualizador'`).
- **Panel "Usuarios y roles"** (`Settings.tsx`, componente `GestionUsuarios` +
  `src/hooks/useUsuarios.ts`): solo visible si `esAdmin`. Lista todas las cuentas
  registradas y deja cambiar el rol con un `<select>`. La app nunca crea cuentas con
  contraseña por su cuenta — cada persona se registra sola desde "Crear cuenta"
  (queda `visualizador`), y el admin la sube de rol después desde este panel. La
  primera vez que exista un admin hay que promoverlo a mano desde el Table Editor de
  Supabase (bootstrap, ver comentario al final de `agregar_auth_roles.sql`) — de ahí
  en adelante todo se maneja desde la web. Solo un `admin` puede cambiar roles: lo
  impone la RLS de `usuarios`, no solo el `if` de React.
- `puedeEditar` = `rol === 'admin' || rol === 'editor'` — gatea los botones de
  escritura en `Gallery.tsx`, `Planes.tsx` y `Audios.tsx` (subir/editar/eliminar
  desaparecen para `visualizador`; el resto de la web sigue siendo de solo lectura
  para todos los roles igual que antes, ahí no cambió nada).
- **Duración de sesión** (Ajustes): `duracionSesion` = `'siempre'` (default, Supabase
  mantiene la sesión sola vía refresh token) o `'1h'` — en ese caso `AuthContext` guarda
  la hora de login en `localStorage` y se auto-desloguea con un `setTimeout` al cumplirse.
- `VITE_ACCESS_CODE` quedó **obsoleto** (ya no se usa en ningún lado, se puede borrar
  del `.env` cuando quieras).

## Rutas (`src/App.tsx`)

Todas dentro de `AppLayout` (`src/components/layout/AppLayout.tsx` con `Header` +
`Sidebar`), gateadas por `isUnlocked`:

| Ruta | Página | Contenido |
|---|---|---|
| `/` | `Home.tsx` | dashboard / frases |
| `/mensajes` | `Messages.tsx` | tabla `mensajes` / `cartas` |
| `/galeria` | `Gallery.tsx` | tabla `galeria` + subida propia vía API (ver abajo) |
| `/playlist` | `Playlist.tsx` | embed de Spotify (`VITE_SPOTIFY_PLAYLIST_URL`); la tabla `playlist` de `schema.sql` no se usa desde acá |
| `/audios` | `Audios.tsx` | tabla `audios` + bucket Storage `audios-files` (subir, nombrar, reproducir, eliminar) |
| `/quien-es` | `AboutHer.tsx` | tablas `biografia`, `rasgos`, `curiosidades` |
| `/fechas` | `Timeline.tsx` | tabla `timeline` |
| `/planes` | `Planes.tsx` | API propia `/api/planes` (no Supabase) |
| `/secreto` | `Secret.tsx` | tabla `secretos` (desbloqueo por fecha/código) |
| `/nuestro-mundo` | `NuestroMundo.tsx` | tabla `nuestro_mundo` + bucket `mundo-fotos` |
| `/deseos` | `LibroDeseos.tsx` | tabla `deseos` (checkbox cumplido) |
| `/recuerda` | `RecuerdaAElla.tsx` | tabla `recuerda_a_ella` + bucket `recuerda-fotos` |
| `/companeros` | `Companeros.tsx` | tabla `companeros` + bucket `companeros-fotos` |
| `/retos` | `Retos.tsx` | tabla `retos` (challenges de pareja) |
| `/voces` | `AlbumVoces.tsx` | tabla `voces` + bucket `voces-audios` |
| `/pelis` | `PeliculasSeries.tsx` | tabla `pelis` + bucket `pelis-posters` |
| `/muro` | `MuroPostIts.tsx` | tabla `postits` (notas adhesivas) |
| `/comparador` | `Comparador.tsx` | tabla `comparador` (Él vs Ella) |
| `/logros` | `Logros.tsx` | tabla `logros` (achievements) |
| `/configuracion` | `Settings.tsx` | tabla `configuracion` |

## Subida de archivos: Supabase Storage (patrón actual)

**Galería, Planes y Audios** guardan sus archivos en **Supabase Storage** (buckets
públicos), no en el servidor Node. Patrón en cada hook (`useGallery.ts`, `usePlanes.ts`,
`useAudios.ts`): `supabase.storage.from(BUCKET).upload(...)` → `getPublicUrl(...)` →
insert en la tabla con esa URL. Al borrar, primero se borra la fila y después el
archivo del bucket (best-effort, con `.catch(() => undefined)`).

| Sección | Tabla | Bucket |
|---|---|---|
| Galería | `galeria` | `galeria-fotos` |
| Planes | `planes` (⚠️ no está en `supabase/schema.sql`, ver nota abajo) | `planes-fotos` |
| Audios | `audios` | `audios-files` |
| Nuestro Mundo | `nuestro_mundo` | `mundo-fotos` |
| Me Recuerda a Ella | `recuerda_a_ella` | `recuerda-fotos` |

### Servidor Node en `server/` — código legado, ya no se usa

`server/galleryStore.mjs` + `server/galleryPlugin.mjs` (API `/api/gallery/*`) y
`server/planesStore.mjs` + `server/planesPlugin.mjs` (API `/api/planes*`) fueron el
primer approach (guardar archivos en disco), **reemplazado** por Supabase Storage.
Ningún componente de `src/` los llama ya — quedaron sin conectar (`vite.config.ts` ni
siquiera registra esos plugins de Vite). `server/serve.mjs` (`npm run serve`) sigue
sirviendo `dist/` + esas APIs viejas, pero es código muerto salvo que se decida
recuperarlo. No tocar/depender de esto para features nuevas; usar siempre el patrón de
Storage de arriba.

### ⚠️ `supabase/schema.sql` no refleja el estado real de la base

La tabla `planes` (usada por `usePlanes.ts`) no existe en `supabase/schema.sql` — se
creó directo en el dashboard de Supabase en algún momento, fuera de los scripts
versionados. Además, las políticas RLS reales de `galeria` y `planes` permiten
**escritura pública** (la app nunca usa Supabase Auth real — `AuthContext.tsx` es solo
un código de acceso local en `sessionStorage`, nunca llama a `supabase.auth`), aunque
`schema.sql` documenta `escritura autenticada`. Antes de asumir que un script SQL
versionado es la fuente de verdad, confirmar el estado real en el dashboard.

## Sección "Audios" (`/audios`)

Lista de audios que se pueden guardar, nombrar, reproducir (uno a la vez, con barra de
progreso) y eliminar. Mismo patrón que Galería/Planes: hook `src/hooks/useAudios.ts` +
página `src/pages/Audios.tsx`. Requiere correr `supabase/agregar_audios.sql` una vez en
el SQL Editor de Supabase (crea la tabla `audios` + el bucket `audios-files` con
políticas públicas de lectura/escritura, siguiendo el mismo criterio que `galeria`).

## Supabase — esquema (`supabase/schema.sql`)

Sitio privado para dos personas: lectura pública vía anon key en casi todas las
tablas, escritura reservada a `auth.role() = 'authenticated'` (en la práctica, el
propio Sebastián administra contenido desde el Table Editor de Supabase con el
service role, no desde la app). Tablas principales: `configuracion`, `biografia`,
`rasgos`, `curiosidades`, `mensajes`, `cartas`, `galeria`, `playlist`, `categorias`,
`gustos`, `frases`, `razones`, `timeline`, `capsulas`, `secretos`, `visitas`,
`notificaciones`, `favoritos`, `usuarios`.

Notas:
- `secretos`: política especial, solo se puede leer si `desbloqueado = true` o
  `fecha_desbloqueo <= current_date`.
- `capsulas.tipo` conserva el valor `'capitulo'` en el check por compatibilidad
  histórica (venía de un apartado "Libro" ya eliminado de la app) — no se usa.
- Otros scripts sueltos en `supabase/`: `agregar_biografia.sql`, `eliminar_sorpresas.sql`,
  `fix_timeline.sql`, `seed_contenido_real.sql`, `seed_mensajes.sql` (migraciones/seeds
  puntuales, no versionado por número — revisar cuál ya se corrió antes de re-correr).

## Exportar información en PDF (botón del Home)

El hero de `Home.tsx` tiene un botón "Exportar información" (reemplazó un ícono
decorativo estático que había ahí) que descarga un PDF de varias páginas con el
resumen de Milena: biografía, rasgos, curiosidades, gustos y razones.

- `src/hooks/useResumenMilena.ts` — junta biografía + rasgos + curiosidades + gustos +
  razones + configuración (mismas tablas que ya usan `AboutHer.tsx`/`Home.tsx`, más
  `razones`/`configuracion` que no se leían juntas en ningún otro lado).
- `src/lib/generarResumenPdf.ts` — arma el PDF a mano con `jsPDF` (texto, rects,
  círculos con opacidad para simular el glow rojo del sitio), replicando la paleta de
  `src/index.css` (fondo casi negro, acentos rojos, tipografía serif para títulos).
  No usa `html2canvas` ni fuentes personalizadas (jsPDF no permite cargar `.ttf` sin
  un paso de build con Node, que no está disponible en este entorno) — usa las fuentes
  base de jsPDF (`times`/`helvetica`) como aproximación a Playfair Display/Inter.
  Incluye una página con el link a la playlist de Spotify (`src/lib/spotify.ts`,
  compartido con `Playlist.tsx`), con `doc.textWithLink` + `doc.link` como zona
  clickeable.
- **Emojis en el PDF**: las fuentes estándar de PDF (Helvetica/Times) no tienen
  glyphs de emoji — por eso al principio salían como jeroglíficos. La solución:
  `emojiToDataUrl()` dibuja cada emoji con la fuente de emoji del sistema
  ("Segoe UI Emoji" en Windows) en un `<canvas>` oculto y lo mete al PDF como imagen
  PNG (`addEmoji()`), no como texto. Ojo: en Windows los emojis de bandera (🇨🇴, etc.)
  se ven como letras en un cuadro (ej. "CO") en vez de la bandera real — es una
  limitación de la fuente Segoe UI Emoji del sistema operativo, no del código.
- Depende de `jspdf` (agregado a `package.json`, **hay que correr `npm install`** para
  que se descargue — no se pudo instalar automáticamente en este entorno porque no
  tiene Node.js disponible).

## Tipos (`src/types/index.ts`)

Interfaces en español que reflejan 1:1 las tablas de Supabase: `Mensaje`,
`FotoGaleria`, `CancionPlaylist`, `Razon`, `Gusto`, `EventoTimeline`, `Secreto`,
`Frase`, `BiografiaInfo`, `Rasgo`, `Curiosidad`, `Configuracion`.

## Git

Repo local en `C:\SebastianProyectos\Mile\Princess_Mile`, rama `main`, con remoto
`origin` configurado. Historial corto (proyecto reciente, ~5 commits al momento de
este documento).

## Nuevas secciones (nov 2026)

### Nuestro Mundo (`/nuestro-mundo`)
Lugares visitados juntos. Tabla `nuestro_mundo` + bucket `mundo-fotos`. Cada lugar
tiene título, descripción, foto, fecha y ubicación. Hook `useNuestroMundo.ts`, página
`NuestroMundo.tsx`. Admin/editor puede agregar y eliminar.

### Libro de Deseos (`/deseos`)
Lista de deseos con checkbox para marcar cumplidos. Tabla `deseos`. Hook `useDeseos.ts`,
página `LibroDeseos.tsx`. Muestra pendientes arriba, cumplidos abajo (tachados).
Admin/editor puede agregar, marcar cumplido/pendiente y eliminar.

### Me Recuerda a Ella (`/recuerda`)
Galería de imágenes con texto opcional de por qué le recuerda a ella. Tabla
`recuerda_a_ella` + bucket `recuerda-fotos`. Hook `useRecuerdaAElla.ts`, página
`RecuerdaAElla.tsx`. Solo admin/editor agrega (imagen obligatoria, texto opcional).
Al hacer clic en una imagen, se muestra el texto superpuesto.

### Contador de relación (Home)
Widget en tiempo real en `Home.tsx` que cuenta días/horas/minutos/segundos desde el
14 de mayo de 2026. Usa `setInterval(1000)` con cleanup.

### Compañeros (`/companeros`)
Mascotas de la pareja. Tabla `companeros` + bucket `companeros-fotos`. Cada mascota
tiene nombre y foto circular. Layout: fotos alternando izquierda/derecha conectadas
por huellitas SVG y línea punteada vertical. Hook `useCompaneros.ts`, página
`Companeros.tsx`. Admin/editor puede agregar y eliminar.

### Retos de Pareja (`/retos`)
Challenges para hacer juntos. Tabla `retos`. Hook `useRetos.ts`, página `Retos.tsx`.
Cards con checkbox para marcar completado (guarda fecha). Pendientes arriba, completados
abajo con fecha. Admin/editor crea, completa/deshace y elimina.

### Álbum de Voces (`/voces`)
Notas de voz personales. Tabla `voces` + bucket `voces-audios`. Hook `useVoces.ts`,
página `AlbumVoces.tsx`. Cada voz tiene título y audio. Play/pause inline con Audio API.
Admin/editor puede subir y eliminar.

### Películas y Series (`/pelis`)
Tracker de lo que han visto o quieren ver. Tabla `pelis` + bucket `pelis-posters`.
Hook `usePelis.ts`, página `PeliculasSeries.tsx`. Separado en "Por ver" y "Ya vimos".
Rating 1-5 estrellas para él y ella (campo depende del rol). Comentario por peli.
Admin/editor puede agregar, marcar vista, calificar y eliminar.

### Muro de Post-its (`/muro`)
Notas adhesivas de colores en un tablero visual. Tabla `postits`. Hook `usePostIts.ts`,
página `MuroPostIts.tsx`. Posición aleatoria, colores seleccionables, autor automático
del usuario logueado. Admin/editor puede pegar notas y eliminar.

### Comparador Él vs Ella (`/comparador`)
Preguntas donde ambos responden por separado y luego se revelan las respuestas lado a
lado. Tabla `comparador`. Hook `useComparador.ts`, página `Comparador.tsx`. Solo admin
crea preguntas. Admin responde `respuesta_el`, no-admin responde `respuesta_ella`.
Cuando ambos respondieron, el admin puede "revelar" y se muestran juntas. Solo admin
elimina.

### Logros Desbloqueados (`/logros`)
Badges tipo videojuego para momentos importantes. Tabla `logros`. Hook `useLogros.ts`,
página `Logros.tsx`. Cada logro tiene icono (emoji), título y descripción. Admin los
crea bloqueados y los desbloquea cuando se cumplen (guarda fecha). Desbloqueados se
muestran con animación, bloqueados en gris.

**SQL v1**: `supabase/agregar_nuevas_secciones.sql` crea 4 tablas + 3 buckets.
**SQL v2**: `supabase/agregar_secciones_v2.sql` crea 6 tablas + 2 buckets adicionales.
Ambos con RLS pública para lectura y autenticada para escritura. Correr en SQL Editor.

## Exportar resumen

Dos formatos desde Home.tsx (botones en el hero):

1. **PDF** (`src/lib/generarResumenPdf.ts`) — documento A4 multi-página con jsPDF:
   portada, biografía, rasgos, curiosidades, gustos, playlist, razones, cierre.
   Paleta oscura/roja del sitio. Emojis vía canvas→PNG por limitación de fuentes PDF.

2. **Imagen** (`src/lib/generarResumenImagen.ts`) — PNG 1080×1920 (story) generado
   con Canvas API: foto circular, nombre, apodo, frase, contador de relación, rasgos
   (pills), top 3 razones, estrellas y glow de fondo. En móvil usa `navigator.share()`
   nativo; en desktop descarga el archivo. No requiere dependencias externas.

## Fondo animado global (`AnimatedBackground`)

`src/components/ui/AnimatedBackground.tsx` — componente reutilizable que renderiza:
- Un **canvas de estrellas** (partículas rosa-rojizas que parpadean suavemente)
- Dos **orbs de glow** (rojo oscuro, con animación `driftA/driftB` que flotan)
- Dos **ribbons SVG** (líneas curvas rojas con efecto de trazo que se dibuja +
  shimmer, mezcladas con `mix-blend-mode: screen`)

Se usa en **dos lugares**:
1. `Login.tsx` — dentro de `.login-stage` (cubre todo el viewport detrás de la card)
2. `AppLayout.tsx` — dentro de `.app-stage` (fondo fijo detrás de sidebar + contenido;
   sidebar y header son semi-transparentes con `backdrop-blur-xl` así que las estrellas
   se ven sutilmente a través)

Todos los keyframes y estilos del fondo + la card del login están en `src/index.css`
(sección "Animated background" y "Login stage & card"). La antigua clase `.noise-bg` ya
no se usa en ningún componente pero su definición CSS se mantiene por compatibilidad.

## Login rediseñado

`Login.tsx` y `ResetPassword.tsx` usan `src/components/auth/AuthShell.tsx` + `auth.css`:
pantalla espacial roja a dos columnas en PC (≥900px) y apilada en móvil. El fondo son
dos SVG propios en `src/assets/login/` (`espacio.svg` y `espacio-movil.svg`). Debajo del
correo va "¿La olvidaste?" y abajo "Crear una cuenta" (no hay login con Google/Facebook).
Al registrarse, el nombre va en `user_metadata` y la fila de `usuarios` se crea en la
primera sesión (`cargarUsuario`), también si Supabase pide confirmar el correo.

## Convenciones

- Todo el código de dominio (UI visible, comentarios de negocio, nombres de tabla/campo)
  está en español; identificadores de código (funciones, hooks) en inglés/camelCase.
- No hay tests configurados.
- No hay ESLint, se usa `oxlint` (`.oxlintrc.json`).

### Cupones (`/cupones`) y reclamos
Tablas `cupones` y `reclamos` (`supabase/agregar_cupones_reclamos.sql`). La columna
`usuarios.es_emisor` marca la cuenta de Sebastián: crea y borra cupones y ve los
reclamos en el Home (`MeIgnoras.tsx`); la otra cuenta canjea y reclama. Los mensajes
están en `src/data/mensajesNoTeIgnoro.ts`.
