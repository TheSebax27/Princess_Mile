export interface Mensaje {
  id: string;
  numero: number;
  titulo: string;
  contenido: string;
  fecha: string;
  leido: boolean;
}

export interface ComentarioMensaje {
  id: string;
  mensaje_id: string;
  autor: string;
  texto: string;
  created_at: string;
}

export interface FotoGaleria {
  id: string;
  url: string;
  titulo?: string;
  descripcion?: string;
  fecha?: string;
  ancho: number;
  alto: number;
}

export interface CancionPlaylist {
  id: string;
  titulo: string;
  artista: string;
  portada_url: string;
  audio_url: string;
  duracion: number; // segundos
  orden: number;
}

export interface Razon {
  id: string;
  numero: number;
  texto: string;
  emoji: string;
}

export interface Gusto {
  id: string;
  categoria: string;
  nombre: string;
  icono: string;
}

export interface EventoTimeline {
  id: string;
  fecha: string;
  titulo: string;
  descripcion: string;
  icono?: string;
}

export interface Secreto {
  id: string;
  fecha_desbloqueo: string;
  contenido?: string;
  desbloqueado: boolean;
}

export interface Frase {
  id: string;
  texto: string;
}

// "Quién es": datos base (fila única, tabla `biografia`)
export interface BiografiaInfo {
  id?: number;
  nombre: string;
  apodo?: string;
  frase_corta: string;
  bio: string;
}

// "Quién es": rasgos de personalidad (tabla `rasgos`, una fila por rasgo)
export interface Rasgo {
  id: string;
  texto: string;
  orden?: number;
}

// "Quién es": curiosidades (tabla `curiosidades`, una fila por curiosidad)
export interface Curiosidad {
  id: string;
  emoji: string;
  texto: string;
  orden?: number;
}

export interface Configuracion {
  nombre_visitante: string;
  nombre_ella: string;
  lema: string;
}

export interface LugarMundo {
  id: string;
  titulo: string;
  descripcion: string | null;
  foto_url: string | null;
  fecha: string | null;
  ubicacion: string | null;
}

export interface Deseo {
  id: string;
  texto: string;
  cumplido: boolean;
}

export interface RecuerdaAElla {
  id: string;
  foto_url: string;
  texto: string | null;
}

export interface Companero {
  id: string;
  nombre: string;
  foto_url: string;
}

export interface Reto {
  id: string;
  titulo: string;
  descripcion: string;
  completado: boolean;
  fecha_completado: string | null;
}

export interface Voz {
  id: string;
  titulo: string;
  audio_url: string;
  duracion: number;
  created_at: string;
}

export interface Peli {
  id: string;
  titulo: string;
  tipo: 'pelicula' | 'serie';
  poster_url: string | null;
  rating_el: number | null;
  rating_ella: number | null;
  comentario: string;
  vista: boolean;
}

export interface PostIt {
  id: string;
  texto: string;
  color: string;
  pos_x: number;
  pos_y: number;
  autor: string;
}

export interface Comparacion {
  id: string;
  pregunta: string;
  respuesta_el: string;
  respuesta_ella: string;
  revelado: boolean;
}

export interface Logro {
  id: string;
  titulo: string;
  descripcion: string;
  icono: string;
  desbloqueado: boolean;
  fecha_desbloqueo: string | null;
}

export interface Cita {
  id: string;
  numero: number;
  titulo: string;
  lugar: string;
  descripcion: string;
  fecha: string | null;
  foto_url: string | null;
  completada: boolean;
}

export type Rol = 'admin' | 'editor' | 'visualizador';

export interface Usuario {
  id: string;
  auth_id: string;
  nombre: string;
  rol: Rol;
  es_emisor?: boolean;
}

export interface Cupon {
  id: string;
  titulo: string;
  descripcion: string;
  vence: string | null;
  canjeado_en: string | null;
  created_at: string;
}
