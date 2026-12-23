import type { SyntheticEvent } from 'react';

// Pide una miniatura ya redimensionada al endpoint de transformación de
// imágenes de Supabase Storage, en vez de descargar el archivo original.
// Si la URL no es de un bucket público de Supabase, o viene vacía/nula por
// algún dato suelto en la base, la devuelve tal cual (nunca revienta el render).
export function thumbnailUrl(url: string, width = 400): string {
  if (!url) return url;
  const marker = '/storage/v1/object/public/';
  const idx = url.indexOf(marker);
  if (idx === -1) return url;
  const base = url.slice(0, idx);
  const path = url.slice(idx + marker.length);
  return `${base}/storage/v1/render/image/public/${path}?width=${width}&resize=contain`;
}

// Si el endpoint de transformación de imágenes no está disponible (plan sin
// esa función, URL rara, etc.), este handler de onError hace que la imagen
// vuelva a pedirse en su tamaño original en vez de quedar rota.
export function fallbackAOriginal(original: string) {
  return (e: SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.src !== original) img.src = original;
  };
}
