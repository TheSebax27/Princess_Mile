// Pide una miniatura ya redimensionada al endpoint de transformación de
// imágenes de Supabase Storage, en vez de descargar el archivo original.
// Si la URL no es de un bucket público de Supabase, la devuelve tal cual
// (fotos "bundled" en src/assets, blobs de preview, etc. no se tocan).
export function thumbnailUrl(url: string, width = 400): string {
  const marker = '/storage/v1/object/public/';
  const idx = url.indexOf(marker);
  if (idx === -1) return url;
  const base = url.slice(0, idx);
  const path = url.slice(idx + marker.length);
  return `${base}/storage/v1/render/image/public/${path}?width=${width}&resize=contain`;
}
