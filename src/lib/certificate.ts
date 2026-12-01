import type { CertificateData, RankTier } from '../types/typing';
import { formatDurationLabel, getRankMeta } from './ranks';
import { createCertificatePdfBlob } from './pdfGenerator';

const CERT_WIDTH = 2400;
const CERT_HEIGHT = 1700;

interface TierPalette {
  primary: string;
  secondary: string;
  ribbonText: string;
  sealBg: string;
  sealRing: string;
}

const TIER_PALETTES: Record<Exclude<RankTier, 'beginner'>, TierPalette> = {
  bronze: {
    primary: '#B46928',
    secondary: '#E2A363',
    ribbonText: '#FFF8EE',
    sealBg: '#2A1B10',
    sealRing: '#D98E4A',
  },
  silver: {
    primary: '#64748B',
    secondary: '#CBD5E1',
    ribbonText: '#F8FAFC',
    sealBg: '#161E2B',
    sealRing: '#B8C4D4',
  },
  gold: {
    primary: '#B48216',
    secondary: '#F3C95E',
    ribbonText: '#FFFDF5',
    sealBg: '#241B0A',
    sealRing: '#EAB308',
  },
  platinum: {
    primary: '#0369A1',
    secondary: '#7DD3FC',
    ribbonText: '#F0F9FF',
    sealBg: '#0B1E2E',
    sealRing: '#38BDF8',
  },
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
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

function drawTypeMandalEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number
) {
  const half = size / 2;
  const x = cx - half;
  const y = cy - half;

  ctx.save();

  // Outer dark tile
  drawRoundedRect(ctx, x, y, size, size, size * 0.22);
  const bgGrad = ctx.createLinearGradient(x, y, x + size, y + size);
  bgGrad.addColorStop(0, '#1B2330');
  bgGrad.addColorStop(1, '#0E1219');
  ctx.fillStyle = bgGrad;
  ctx.fill();

  // Outer keycap bevel
  const pad1 = size * 0.14;
  drawRoundedRect(ctx, x + pad1, y + pad1, size - pad1 * 2, size - pad1 * 2, size * 0.13);
  ctx.fillStyle = '#18202D';
  ctx.fill();
  ctx.lineWidth = Math.max(2, size * 0.02);
  ctx.strokeStyle = '#334055';
  ctx.stroke();

  // Inner keycap dish
  const pad2 = size * 0.21;
  drawRoundedRect(ctx, x + pad2, y + pad2 * 0.94, size - pad2 * 2, size - pad2 * 2.08, size * 0.08);
  ctx.fillStyle = '#0F141C';
  ctx.fill();

  // Geometric "TM"
  ctx.fillStyle = '#F3F6FA';
  ctx.font = `700 ${Math.round(size * 0.34)}px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText('T', cx - size * 0.01, cy - size * 0.02);

  const goldGrad = ctx.createLinearGradient(cx, cy - size * 0.2, cx, cy + size * 0.2);
  goldGrad.addColorStop(0, '#F6C860');
  goldGrad.addColorStop(1, '#D4922A');
  ctx.fillStyle = goldGrad;
  ctx.textAlign = 'left';
  ctx.fillText('M', cx + size * 0.01, cy - size * 0.02);

  // Tactile homing bar
  const barW = size * 0.2;
  const barH = Math.max(3, size * 0.032);
  drawRoundedRect(ctx, cx - barW / 2, cy + size * 0.19, barW, barH, barH / 2);
  ctx.fillStyle = goldGrad;
  ctx.fill();

  ctx.restore();
}

function drawMedalSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  tier: Exclude<RankTier, 'beginner'>,
  palette: TierPalette
) {
  ctx.save();

  // Subtle ribbon tails
  ctx.fillStyle = palette.primary;
  ctx.beginPath();
  ctx.moveTo(cx - radius * 0.45, cy + radius * 0.55);
  ctx.lineTo(cx - radius * 0.65, cy + radius * 1.48);
  ctx.lineTo(cx - radius * 0.25, cy + radius * 1.28);
  ctx.lineTo(cx - radius * 0.04, cy + radius * 1.48);
  ctx.lineTo(cx - radius * 0.02, cy + radius * 0.65);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx + radius * 0.45, cy + radius * 0.55);
  ctx.lineTo(cx + radius * 0.65, cy + radius * 1.48);
  ctx.lineTo(cx + radius * 0.25, cy + radius * 1.28);
  ctx.lineTo(cx + radius * 0.04, cy + radius * 1.48);
  ctx.lineTo(cx + radius * 0.02, cy + radius * 0.65);
  ctx.closePath();
  ctx.fill();

  // Outer scalloped starburst seal
  const teeth = 28;
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const angle = (i * Math.PI) / teeth;
    const r = i % 2 === 0 ? radius : radius * 0.91;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  const sealGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  sealGrad.addColorStop(0, palette.secondary);
  sealGrad.addColorStop(0.5, palette.primary);
  sealGrad.addColorStop(1, palette.secondary);
  ctx.fillStyle = sealGrad;
  ctx.fill();

  // Inner dark medallion
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.77, 0, Math.PI * 2);
  ctx.fillStyle = palette.sealBg;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = palette.sealRing;
  ctx.stroke();

  // Inner fine ring
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.66, 0, Math.PI * 2);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.stroke();

  // Top star inside seal
  ctx.fillStyle = palette.secondary;
  ctx.beginPath();
  const starY = cy - radius * 0.34;
  const srOuter = radius * 0.14;
  const srInner = radius * 0.06;
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? srOuter : srInner;
    const sx = cx + Math.cos(a) * r;
    const sy = starY + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fill();

  // Rank text inside seal
  const rankMeta = getRankMeta(tier);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${Math.round(radius * 0.25)}px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(rankMeta.shortLabel.toUpperCase(), cx, cy + radius * 0.06);

  ctx.fillStyle = palette.secondary;
  ctx.font = `600 ${Math.round(radius * 0.14)}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.fillText(`${rankMeta.minWpm}+ WPM`, cx, cy + radius * 0.32);

  ctx.restore();
}

export function renderCertificateCanvas(data: CertificateData): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = CERT_WIDTH;
  canvas.height = CERT_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const palette = TIER_PALETTES[data.rank];
  const rankMeta = getRankMeta(data.rank);

  // 1. Rich warm archival parchment paper backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, CERT_WIDTH, CERT_HEIGHT);
  bgGrad.addColorStop(0, '#FCFBF8');
  bgGrad.addColorStop(0.5, '#F7F4EC');
  bgGrad.addColorStop(1, '#F1ECE0');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CERT_WIDTH, CERT_HEIGHT);

  // Subtle geometric architectural corner grid texture (very low contrast, archival feel)
  ctx.save();
  ctx.strokeStyle = 'rgba(20, 26, 36, 0.035)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(CERT_WIDTH, 0, 260 + i * 95, Math.PI * 0.5, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, CERT_HEIGHT, 260 + i * 95, -Math.PI * 0.5, 0);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Outer dark obsidian framing border
  ctx.strokeStyle = '#141923';
  ctx.lineWidth = 18;
  ctx.strokeRect(58, 58, CERT_WIDTH - 116, CERT_HEIGHT - 116);

  // Inner metallic accent border
  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 4;
  ctx.strokeRect(86, 86, CERT_WIDTH - 172, CERT_HEIGHT - 172);

  // Fine hairline interior border
  ctx.strokeStyle = 'rgba(20, 25, 35, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(102, 102, CERT_WIDTH - 204, CERT_HEIGHT - 204);

  // Clean corner brackets
  const cornerLen = 46;
  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 5;
  const corners = [
    [118, 118, 1, 1],
    [CERT_WIDTH - 118, 118, -1, 1],
    [118, CERT_HEIGHT - 118, 1, -1],
    [CERT_WIDTH - 118, CERT_HEIGHT - 118, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * cornerLen);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * cornerLen, cy);
    ctx.stroke();
  }

  // 3. Top Brand Header: Custom Type Mandal Logo + Wordmark
  drawTypeMandalEmblem(ctx, CERT_WIDTH / 2 - 215, 224, 112);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#111622';
  ctx.font = '700 58px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Type Mandal', CERT_WIDTH / 2 - 134, 210);

  ctx.fillStyle = '#5B6577';
  ctx.font = '600 22px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif';
  ctx.fillText('OFFLINE TYPING MASTERY & ERGONOMICS', CERT_WIDTH / 2 - 134, 255);

  // Divider line under brand header
  ctx.strokeStyle = 'rgba(20, 25, 35, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(420, 320);
  ctx.lineTo(CERT_WIDTH - 420, 320);
  ctx.stroke();

  // 4. Certificate Title
  ctx.textAlign = 'center';
  ctx.fillStyle = palette.primary;
  ctx.font = '700 28px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif';
  ctx.fillText('OFFICIAL CERTIFICATE OF ACHIEVEMENT', CERT_WIDTH / 2, 392);

  ctx.fillStyle = '#111622';
  ctx.font = '700 76px Georgia, "Times New Roman", serif';
  ctx.fillText('Touch Typing Proficiency', CERT_WIDTH / 2, 476);

  // Presentation line
  ctx.fillStyle = '#4B5565';
  ctx.font = '500 32px Georgia, "Times New Roman", serif';
  ctx.fillText('This certifies that', CERT_WIDTH / 2, 578);

  // 5. Recipient Name (auto-scaled to fit cleanly)
  const displayName = data.recipientName.trim() || 'Type Mandal Typist';
  let nameFontSize = 104;
  ctx.font = `700 ${nameFontSize}px Georgia, "Times New Roman", serif`;
  while (ctx.measureText(displayName).width > 1680 && nameFontSize > 52) {
    nameFontSize -= 4;
    ctx.font = `700 ${nameFontSize}px Georgia, "Times New Roman", serif`;
  }
  ctx.fillStyle = '#0F141E';
  ctx.fillText(displayName, CERT_WIDTH / 2, 686);

  // Elegant underline beneath recipient name
  const nameUnderlineW = Math.min(1160, Math.max(540, ctx.measureText(displayName).width + 140));
  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(CERT_WIDTH / 2 - nameUnderlineW / 2, 748);
  ctx.lineTo(CERT_WIDTH / 2 + nameUnderlineW / 2, 748);
  ctx.stroke();

  // Device ID line
  ctx.fillStyle = '#64748B';
  ctx.font = '600 25px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(`Device ID: ${data.deviceId}`, CERT_WIDTH / 2, 792);

  // 6. Achievement Prose
  const sessionDesc =
    data.mode === 'test'
      ? `a timed ${formatDurationLabel(data.durationSec)} typing test`
      : `a ${formatDurationLabel(data.durationSec)} typing practice session`;

  ctx.fillStyle = '#334155';
  ctx.font = '400 33px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif';
  ctx.fillText(
    `has demonstrated disciplined keyboard mastery in ${sessionDesc} and earned the`,
    CERT_WIDTH / 2,
    870
  );

  ctx.fillStyle = palette.primary;
  ctx.font = '700 42px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif';
  ctx.fillText(rankMeta.label, CERT_WIDTH / 2, 932);

  // 7. Metrics Band (clean hairline-divided editorial strip, zero boxy clutter)
  const bandTop = 1010;
  const bandHeight = 196;
  const bandLeft = 250;
  const bandWidth = CERT_WIDTH - 500;

  drawRoundedRect(ctx, bandLeft, bandTop, bandWidth, bandHeight, 20);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(20, 25, 35, 0.12)';
  ctx.stroke();

  const formattedDate = new Date(data.dateISO).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const metrics = [
    { label: 'ACHIEVED SPEED', value: `${data.wpm} WPM` },
    { label: 'ACCURACY', value: `${data.accuracy.toFixed(1)}%` },
    { label: 'BADGE TIER', value: rankMeta.shortLabel },
    { label: 'DATE EARNED', value: formattedDate },
  ];

  const colW = bandWidth / metrics.length;
  metrics.forEach((m, idx) => {
    const colCenterX = bandLeft + colW * idx + colW / 2;

    if (idx > 0) {
      ctx.strokeStyle = 'rgba(20, 25, 35, 0.1)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bandLeft + colW * idx, bandTop + 36);
      ctx.lineTo(bandLeft + colW * idx, bandTop + bandHeight - 36);
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#64748B';
    ctx.font = '600 22px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif';
    ctx.fillText(m.label, colCenterX, bandTop + 64);

    ctx.fillStyle = idx === 0 ? palette.primary : '#0F172A';
    ctx.font = '700 48px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText(m.value, colCenterX, bandTop + 132);
  });

  // 8. Footer Signatures & Official Metallic Seal
  const footerY = 1405;

  // Left signature block: Creator & Verification
  ctx.textAlign = 'center';
  const leftSigX = 560;
  ctx.fillStyle = '#1E293B';
  ctx.font = 'italic 600 44px Georgia, "Times New Roman", serif';
  ctx.fillText('Sourav Mandal', leftSigX, footerY - 22);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(leftSigX - 210, footerY + 18);
  ctx.lineTo(leftSigX + 210, footerY + 18);
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = '600 23px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Founder & Creator, Type Mandal', leftSigX, footerY + 56);

  // Center Medal Seal
  drawMedalSeal(ctx, CERT_WIDTH / 2, footerY - 12, 114, data.rank, palette);

  // Right verification block: Offline Verification Code & Device Stamp
  const rightSigX = CERT_WIDTH - 560;
  ctx.fillStyle = '#1E293B';
  ctx.font = '700 32px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(data.certificateId, rightSigX, footerY - 16);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rightSigX - 210, footerY + 18);
  ctx.lineTo(rightSigX + 210, footerY + 18);
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = '600 23px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Offline Verification ID', rightSigX, footerY + 56);

  // Bottom official credit line
  ctx.textAlign = 'center';
  ctx.fillStyle = '#475569';
  ctx.font = '600 24px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif';
  ctx.fillText(
    'Verified by Type Mandal  •  Created by Sourav Mandal',
    CERT_WIDTH / 2,
    CERT_HEIGHT - 134
  );

  return canvas;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function buildSafeFilename(data: CertificateData, ext: 'png' | 'pdf'): string {
  const cleanName = (data.recipientName || 'Typist')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return `Type-Mandal-Certificate-${cleanName || 'Typist'}-${data.wpm}WPM.${ext}`;
}

export async function downloadCertificatePng(data: CertificateData): Promise<void> {
  const canvas = renderCertificateCanvas(data);
  const filename = buildSafeFilename(data, 'png');
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          triggerBlobDownload(blob, filename);
        } else {
          const dataUrl = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.href = dataUrl;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
        resolve();
      },
      'image/png',
      1.0
    );
  });
}

export function downloadCertificatePdf(data: CertificateData): void {
  const canvas = renderCertificateCanvas(data);
  const filename = buildSafeFilename(data, 'pdf');
  const pdfBlob = createCertificatePdfBlob(
    canvas,
    `Type Mandal Certificate - ${data.recipientName} (${data.wpm} WPM)`
  );
  triggerBlobDownload(pdfBlob, filename);
}

export function buildCertificateId(deviceId: string, wpm: number, dateISO: string): string {
  const cleanDev = deviceId.replace(/^TM-/, '').slice(0, 4);
  const d = new Date(dateISO);
  const y = d.getFullYear().toString().slice(-2);
  const m = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `TM-${cleanDev}-${y}${m}${day}-${wpm}`;
}
