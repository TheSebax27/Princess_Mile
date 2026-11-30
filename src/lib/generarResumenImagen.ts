import type { ResumenMilenaData } from './generarResumenPdf';

const W = 1080;
const H = 1920;

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo cargar la imagen'));
    img.src = url;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCircularImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  radius: number,
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  const size = radius * 2;
  const scale = Math.max(size / img.width, size / img.height);
  const sw = img.width * scale;
  const sh = img.height * scale;
  ctx.drawImage(img, cx - sw / 2, cy - sh / 2, sw, sh);
  ctx.restore();
}

function drawHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(size / 30, size / 30);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-1, -4, -15, -8, -15, 2);
  ctx.bezierCurveTo(-15, 10, 0, 18, 0, 24);
  ctx.bezierCurveTo(0, 18, 15, 10, 15, 2);
  ctx.bezierCurveTo(15, -8, 1, -4, 0, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawStars(ctx: CanvasRenderingContext2D, count: number) {
  for (let i = 0; i < count; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = Math.random() * 1.5 + 0.3;
    const alpha = Math.random() * 0.6 + 0.2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 180, 190, ${alpha})`;
    ctx.fill();
  }
}

function contadorDesde(fecha: Date) {
  const ms = Date.now() - fecha.getTime();
  if (ms < 0) return { dias: 0, meses: 0 };
  const dias = Math.floor(ms / 86400000);
  const meses = Math.floor(dias / 30.44);
  return { dias, meses };
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 3,
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

export interface ResumenImagenData extends ResumenMilenaData {
  contadorFecha: Date;
}

export async function generarResumenImagen(data: ResumenImagenData): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas no soportado');

  // === FONDO ===
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#0a0406');
  bgGrad.addColorStop(0.3, '#0d0608');
  bgGrad.addColorStop(0.6, '#120409');
  bgGrad.addColorStop(1, '#080304');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Estrellas
  drawStars(ctx, 120);

  // Glow orbs
  const glow1 = ctx.createRadialGradient(200, 300, 0, 200, 300, 350);
  glow1.addColorStop(0, 'rgba(193, 18, 31, 0.15)');
  glow1.addColorStop(1, 'rgba(193, 18, 31, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(880, 1500, 0, 880, 1500, 400);
  glow2.addColorStop(0, 'rgba(120, 0, 0, 0.12)');
  glow2.addColorStop(1, 'rgba(120, 0, 0, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // === FOTO CIRCULAR ===
  let foto: HTMLImageElement | null = null;
  if (data.fotoUrl) {
    try {
      foto = await loadImage(data.fotoUrl);
    } catch {
      foto = null;
    }
  }

  const photoY = 240;
  const photoR = 140;

  if (foto) {
    // Ring glow
    ctx.beginPath();
    ctx.arc(W / 2, photoY, photoR + 12, 0, Math.PI * 2);
    const ringGlow = ctx.createRadialGradient(W / 2, photoY, photoR - 10, W / 2, photoY, photoR + 20);
    ringGlow.addColorStop(0, 'rgba(230, 57, 70, 0)');
    ringGlow.addColorStop(0.7, 'rgba(230, 57, 70, 0.3)');
    ringGlow.addColorStop(1, 'rgba(230, 57, 70, 0)');
    ctx.fillStyle = ringGlow;
    ctx.fill();

    // Ring border
    ctx.beginPath();
    ctx.arc(W / 2, photoY, photoR + 4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(230, 57, 70, 0.5)';
    ctx.lineWidth = 3;
    ctx.stroke();

    drawCircularImage(ctx, foto, W / 2, photoY, photoR);
  }

  // === NOMBRE ===
  let curY = foto ? photoY + photoR + 50 : 200;

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 56px Georgia, "Times New Roman", serif';
  ctx.fillText(data.info.nombre, W / 2, curY);
  curY += 15;

  if (data.info.apodo) {
    ctx.font = 'italic 30px Georgia, serif';
    ctx.fillStyle = 'rgba(230, 57, 70, 0.9)';
    ctx.fillText(`"${data.info.apodo}"`, W / 2, curY + 30);
    curY += 50;
  }

  // Divider line
  curY += 20;
  const lineGrad = ctx.createLinearGradient(W / 2 - 100, 0, W / 2 + 100, 0);
  lineGrad.addColorStop(0, 'rgba(193, 18, 31, 0)');
  lineGrad.addColorStop(0.5, 'rgba(230, 57, 70, 0.8)');
  lineGrad.addColorStop(1, 'rgba(193, 18, 31, 0)');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 100, curY);
  ctx.lineTo(W / 2 + 100, curY);
  ctx.stroke();

  // Heart on divider
  ctx.fillStyle = 'rgba(230, 57, 70, 0.9)';
  drawHeart(ctx, W / 2, curY - 2, 14);

  // === FRASE CORTA ===
  curY += 40;
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillStyle = 'rgba(179, 179, 179, 0.95)';
  const fraseLines = wrapText(ctx, data.info.frase_corta, W - 160, 2);
  for (const line of fraseLines) {
    ctx.fillText(line, W / 2, curY);
    curY += 36;
  }

  // === CONTADOR ===
  curY += 30;
  const { dias, meses } = contadorDesde(data.contadorFecha);

  drawRoundedRect(ctx, 80, curY, W - 160, 160, 24);
  const cardGrad = ctx.createLinearGradient(80, curY, W - 80, curY + 160);
  cardGrad.addColorStop(0, 'rgba(193, 18, 31, 0.15)');
  cardGrad.addColorStop(1, 'rgba(120, 0, 0, 0.1)');
  ctx.fillStyle = cardGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(193, 18, 31, 0.3)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Heart icon in counter
  ctx.fillStyle = 'rgba(230, 57, 70, 0.9)';
  drawHeart(ctx, W / 2, curY + 40, 18);

  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${dias} días juntos`, W / 2, curY + 100);

  ctx.font = '22px Helvetica, Arial, sans-serif';
  ctx.fillStyle = 'rgba(230, 57, 70, 0.8)';
  ctx.fillText(`${meses} meses de amor ❤️`, W / 2, curY + 135);

  curY += 200;

  // === RASGOS (pills) ===
  if (data.rasgos.length > 0) {
    ctx.font = 'bold 18px Helvetica, Arial, sans-serif';
    ctx.fillStyle = 'rgba(230, 57, 70, 0.7)';
    ctx.fillText('L O   Q U E   L A   H A C E   Ú N I C A', W / 2, curY);
    curY += 30;

    ctx.font = '22px Helvetica, Arial, sans-serif';
    const pillGap = 14;
    const pillH = 44;
    const pillR = pillH / 2;
    const rasgosToShow = data.rasgos.slice(0, 8);

    // Calculate rows
    const rows: string[][] = [[]];
    let rowW = 0;
    const maxRowW = W - 160;
    for (const r of rasgosToShow) {
      const tw = ctx.measureText(r.texto).width + 36;
      if (rowW + tw + pillGap > maxRowW && rows[rows.length - 1].length > 0) {
        rows.push([]);
        rowW = 0;
      }
      rows[rows.length - 1].push(r.texto);
      rowW += tw + pillGap;
    }

    for (const row of rows) {
      let totalW = 0;
      const widths: number[] = [];
      for (const text of row) {
        const tw = ctx.measureText(text).width + 36;
        widths.push(tw);
        totalW += tw;
      }
      totalW += (row.length - 1) * pillGap;
      let px = (W - totalW) / 2;

      for (let i = 0; i < row.length; i++) {
        drawRoundedRect(ctx, px, curY, widths[i], pillH, pillR);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(193, 18, 31, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(row[i], px + widths[i] / 2, curY + 29);
        px += widths[i] + pillGap;
      }
      curY += pillH + 10;
    }
  }

  // === RAZONES (top 3) ===
  curY += 20;
  const topRazones = data.razones.slice(0, 3);
  if (topRazones.length > 0) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px Helvetica, Arial, sans-serif';
    ctx.fillStyle = 'rgba(230, 57, 70, 0.7)';
    ctx.fillText('R A Z O N E S   P A R A   A M A R T E', W / 2, curY);
    curY += 35;

    ctx.textAlign = 'left';
    for (const razon of topRazones) {
      const cardX = 80;
      const cardW = W - 160;
      ctx.font = '24px Georgia, serif';
      const lines = wrapText(ctx, razon.texto, cardW - 80, 2);
      const cardH = 30 + lines.length * 32;

      drawRoundedRect(ctx, cardX, curY, cardW, cardH, 16);
      ctx.fillStyle = 'rgba(17, 17, 17, 0.7)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(36, 36, 36, 0.8)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Number circle
      ctx.beginPath();
      ctx.arc(cardX + 36, curY + cardH / 2, 16, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(193, 18, 31, 0.3)';
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.fillStyle = 'rgba(230, 57, 70, 0.9)';
      ctx.fillText(String(razon.numero), cardX + 36, curY + cardH / 2 + 7);

      ctx.textAlign = 'left';
      ctx.font = '23px Georgia, serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      let ly = curY + 32;
      for (const l of lines) {
        ctx.fillText(l, cardX + 66, ly);
        ly += 32;
      }
      curY += cardH + 12;
    }
  }

  // === FOOTER ===
  const footY = H - 100;
  const footGrad = ctx.createLinearGradient(W / 2 - 120, 0, W / 2 + 120, 0);
  footGrad.addColorStop(0, 'rgba(193, 18, 31, 0)');
  footGrad.addColorStop(0.5, 'rgba(193, 18, 31, 0.4)');
  footGrad.addColorStop(1, 'rgba(193, 18, 31, 0)');
  ctx.strokeStyle = footGrad;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 120, footY);
  ctx.lineTo(W / 2 + 120, footY);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillStyle = 'rgba(230, 57, 70, 0.7)';
  ctx.fillText(`Con todo mi amor, ${data.config.nombre_visitante}`, W / 2, footY + 35);

  ctx.font = '16px Helvetica, Arial, sans-serif';
  ctx.fillStyle = 'rgba(179, 179, 179, 0.4)';
  ctx.fillText('princesa-mile ♥', W / 2, footY + 65);

  // === EXPORT ===
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Error al generar imagen'))),
      'image/png',
      1,
    );
  });

  // Try native share first (mobile), fallback to download
  const file = new File([blob], `resumen-${data.info.nombre.trim().toLowerCase().replace(/\s+/g, '-')}.png`, {
    type: 'image/png',
  });

  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: `Resumen de ${data.info.nombre}` });
  } else {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
  }
}
