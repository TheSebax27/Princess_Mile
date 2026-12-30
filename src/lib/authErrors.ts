// Supabase devuelve sus mensajes de error en inglés. Esto los traduce para que
// no desentonen con el resto de la web, que está toda en español.
const TRADUCCIONES: [string, string][] = [
  ['Invalid login credentials', 'Correo o contraseña incorrectos.'],
  ['Email link is invalid or has expired', 'El enlace venció o ya se usó. Pide uno nuevo.'],
  ['Email not confirmed', 'Todavía no confirmaste tu correo.'],
  ['User already registered', 'Ese correo ya está registrado.'],
  ['Password should be at least 6 characters', 'La contraseña debe tener al menos 6 caracteres.'],
  ['Unable to validate email address', 'El correo no tiene un formato válido.'],
  ['Email rate limit exceeded', 'Demasiados intentos. Esperá unos minutos y volvé a intentar.'],
  ['For security purposes, you can only request this', 'Por seguridad, esperá unos segundos antes de volver a intentar.'],
  ['Token has expired or is invalid', 'El enlace venció o ya se usó. Pedí uno nuevo.'],
  ['New password should be different from the old password', 'La contraseña nueva tiene que ser distinta a la anterior.'],
];

export function traducirErrorAuth(mensaje: string): string {
  const coincidencia = TRADUCCIONES.find(([en]) => mensaje.includes(en));
  return coincidencia ? coincidencia[1] : mensaje;
}
