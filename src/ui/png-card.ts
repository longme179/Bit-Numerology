import { SITE_CONFIG } from '../config/site-config';
import { getChaldeanCompound } from '../content/chaldean-compounds';
import { getArchetype, PERSONAL_YEAR_CONTENT } from '../content/shared-numbers';
import type { FullReading, NumerologySystem } from '../engines';

export interface PngCardOptions {
  ratio: '9:16' | '1:1';
  hideRealName: boolean;
  system: NumerologySystem;
}

function drawWoodFrame(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string) {
  const rings = [
    { inset: 0, color: '#44121C' },
    { inset: 4, color: '#DC7B05' },
    { inset: 8, color: '#B14E05' },
    { inset: 12, color: '#853605' },
    { inset: 16, color: fill },
  ];
  for (const r of rings) {
    ctx.fillStyle = r.color;
    ctx.fillRect(x + r.inset, y + r.inset, w - r.inset * 2, h - r.inset * 2);
  }
  // Stepped corner cutouts
  ctx.fillStyle = '#221C24';
  const corners = [
    [x, y], [x + w - 4, y], [x, y + h - 4], [x + w - 4, y + h - 4],
  ];
  for (const [cx, cy] of corners) {
    ctx.fillRect(cx, cy, 4, 4);
  }
  // Corner rivets
  ctx.fillStyle = '#FFF0BA';
  for (const [rx, ry] of [[x + 8, y + 8], [x + w - 12, y + 8], [x + 8, y + h - 12], [x + w - 12, y + h - 12]]) {
    ctx.fillRect(rx, ry, 4, 4);
  }
}

function truncateToWidth(ctx: CanvasRenderingContext2D, text: string, maxW: number): string {
  if (ctx.measureText(text).width <= maxW) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxW) {
    out = out.slice(0, -1);
  }
  const lastSpace = out.lastIndexOf(' ');
  if (lastSpace > out.length * 0.55) {
    out = out.slice(0, lastSpace);
  }
  return `${out.trimEnd()}…`;
}

function drawStatTile(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, label: string, val: string) {
  ctx.fillStyle = '#5B2B2A';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#D68F54';
  ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
  ctx.fillStyle = '#FFE5BA';
  ctx.fillRect(x + 6, y + 6, w - 12, h - 12);

  const innerW = w - 18;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9B2C16';
  ctx.font = fitFont(ctx, label, innerW, (p) => `${p}px ArkPixel, VT323, monospace`, 17, 11);
  ctx.fillText(truncateToWidth(ctx, label, innerW), x + w / 2, y + 28, innerW);

  ctx.fillStyle = '#44121C';
  ctx.font = fitFont(ctx, val, innerW, (p) => `bold ${p}px Handjet, VT323, monospace`, 40, 22);
  ctx.fillText(truncateToWidth(ctx, val, innerW), x + w / 2, y + h - 18, innerW);
}

function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number,
  buildFont: (px: number) => string,
  startPx: number,
  minPx = 16
): string {
  for (let px = startPx; px >= minPx; px -= 2) {
    const f = buildFont(px);
    ctx.font = f;
    if (ctx.measureText(text).width <= maxW) return f;
  }
  return buildFont(minPx);
}

/**
 * Draw crisp RPG Pixel Character Stat Card onto a Canvas element and return data URL.
 */
export function renderPngStatCard(
  canvas: HTMLCanvasElement,
  reading: FullReading,
  opts: PngCardOptions
): string {
  const isStory = opts.ratio === '9:16';
  const W = isStory ? 540 : 720;
  const H = isStory ? 960 : 720;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.imageSmoothingEnabled = false;

  // 1. Cozy starry night backdrop
  ctx.fillStyle = '#221C24';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255, 240, 186, 0.28)';
  for (let i = 0; i < 36; i++) {
    const sx = ((i * 137) % (W - 24)) + 12;
    const sy = ((i * 211) % (H - 24)) + 12;
    ctx.fillRect(sx, sy, 4, 4);
  }

  // 2. Outer wooden parchment panel
  const pad = 24;
  drawWoodFrame(ctx, pad, pad, W - pad * 2, H - pad * 2, '#FFD284');

  // Determine headline number & stats by selected system
  const { input, phillips, modern, chaldean } = reading;
  const heroNum =
    opts.system === 'phillips'
      ? phillips.rulingNumber.display
      : opts.system === 'modern'
        ? modern.lifePath.display
        : chaldean.destinyNumber.display;
  const heroBase =
    opts.system === 'phillips'
      ? phillips.rulingNumber.value
      : opts.system === 'modern'
        ? modern.lifePath.value
        : chaldean.destinyNumber.value;

  const arch = getArchetype(heroBase);
  const py = modern.cycles.personalYear.value;
  const pyInfo = PERSONAL_YEAR_CONTENT[py];

  const sysTitle =
    opts.system === 'phillips'
      ? 'HỆ DAVID PHILLIPS'
      : opts.system === 'modern'
        ? 'PYTHAGORAS HIỆN ĐẠI'
        : 'CHALDEAN & LẠC THƯ';

  const displayName = opts.hideRealName
    ? input.nickname || `Lữ Khách #${heroBase}`
    : input.fullBirthName;

  const subIdentity = opts.hideRealName
    ? 'Chế độ ẩn thông tin cá nhân'
    : `Ngày sinh: ${input.birthDate.split('-').reverse().join('/')}`;

  const maxTextW = W - pad * 2 - 56;

  // Header Banner
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9B2C16';
  ctx.font = fitFont(ctx, `★ ${SITE_CONFIG.siteName.toUpperCase()} • ${sysTitle} ★`, maxTextW, (p) => `bold ${p}px ArkPixel, VT323, monospace`, 20, 14);
  ctx.fillText(`★ ${SITE_CONFIG.siteName.toUpperCase()} • ${sysTitle} ★`, W / 2, pad + 56);

  // Character Name (auto-fit + ellipsis truncation so long names never overflow wood frame)
  const nameFont = fitFont(ctx, displayName, maxTextW, (p) => `bold ${p}px Handjet, VT323, monospace`, 42, 24);
  ctx.font = nameFont;
  const safeName = truncateToWidth(ctx, displayName, maxTextW);
  ctx.fillStyle = '#E4AE6E';
  ctx.fillText(safeName, W / 2 + 2, pad + 110, maxTextW);
  ctx.fillStyle = '#44121C';
  ctx.fillText(safeName, W / 2, pad + 108, maxTextW);

  ctx.fillStyle = '#853605';
  ctx.font = '22px VT323, monospace';
  ctx.fillText(subIdentity, W / 2, pad + 138);

  // Big Hero Relic Crest Box
  const crestW = 156;
  const crestH = 128;
  const crestX = (W - crestW) / 2;
  const crestY = pad + 158;
  drawWoodFrame(ctx, crestX, crestY, crestW, crestH, '#FFF0BA');
  const heroFont = fitFont(ctx, heroNum, crestW - 36, (p) => `bold ${p}px Handjet, VT323, monospace`, 74, 42);
  ctx.font = heroFont;
  ctx.fillStyle = '#E4AE6E';
  ctx.fillText(heroNum, W / 2 + 3, crestY + 91);
  ctx.fillStyle = '#44121C';
  ctx.fillText(heroNum, W / 2, crestY + 88);

  // Archetype Title + Keywords
  const titleY = crestY + crestH + 38;
  ctx.fillStyle = '#44121C';
  ctx.font = fitFont(ctx, arch.title, maxTextW, (p) => `bold ${p}px Handjet, VT323, monospace`, 30, 18);
  ctx.fillText(arch.title, W / 2, titleY);

  // 3 Keyword Badges
  const kwY = titleY + 18;
  const kwW = 136;
  const kwGap = 14;
  const kwTotal = kwW * 3 + kwGap * 2;
  const kwStart = (W - kwTotal) / 2;
  arch.keywords.forEach((kw, idx) => {
    const bx = kwStart + idx * (kwW + kwGap);
    ctx.fillStyle = '#44121C';
    ctx.fillRect(bx, kwY, kwW, 38);
    ctx.fillStyle = '#FA9305';
    ctx.fillRect(bx + 3, kwY + 3, kwW - 6, 32);
    ctx.fillStyle = '#44121C';
    ctx.font = fitFont(ctx, kw, kwW - 14, (p) => `bold ${p}px VT323, monospace`, 20, 14);
    ctx.fillText(kw, bx + kwW / 2, kwY + 25);
  });

  // 4 RPG Stat Tiles
  const statsY = kwY + 58;
  const statPairs: Array<[string, string]> =
    opts.system === 'phillips'
      ? [
          ['CHỦ ĐẠO', phillips.rulingNumber.display],
          ['MŨI TÊN MẠNH', String(phillips.birthChart.strengthArrows.length)],
          ['ĐỈNH CAO 1', phillips.pyramids[0].display],
          ['NĂM CÁ NHÂN', String(py)],
        ]
      : opts.system === 'modern'
        ? [
            ['ĐƯỜNG ĐỜI', modern.lifePath.display],
            ['SỨ MỆNH', modern.expression.display],
            ['LINH HỒN', modern.soulUrge.display],
            ['NHÂN CÁCH', modern.personality.display],
          ]
        : [
            ['NGÀY SINH', chaldean.psychicNumber.display],
            ['ĐỊNH MỆNH', chaldean.destinyNumber.display],
            ['TÊN (CHEIRO)', chaldean.cheiroName.display],
            ['TÊN (GOODMAN)', chaldean.goodmanName.display],
          ];

  const cols = isStory ? 2 : 4;
  const tileGap = 14;
  const innerW = W - pad * 2 - 56;
  const tileW = Math.floor((innerW - tileGap * (cols - 1)) / cols);
  const tileH = 92;
  const startX = (W - (tileW * cols + tileGap * (cols - 1))) / 2;

  statPairs.forEach(([lbl, val], i) => {
    const r = Math.floor(i / cols);
    const c = i % cols;
    drawStatTile(ctx, startX + c * (tileW + tileGap), statsY + r * (tileH + tileGap), tileW, tileH, lbl, val);
  });

  // Personal Year / Chaldean Compound Highlight Box
  const rowsUsed = isStory ? 2 : 1;
  const bannerY = statsY + rowsUsed * (tileH + tileGap) + 12;
  const bannerH = isStory ? 116 : 84;
  ctx.fillStyle = '#5B2B2A';
  ctx.fillRect(startX, bannerY, innerW, bannerH);
  ctx.fillStyle = '#FFE4B3';
  ctx.fillRect(startX + 4, bannerY + 4, innerW - 8, bannerH - 8);

  ctx.textAlign = 'center';
  if (opts.system === 'chaldean' && chaldean.cheiroName.compound) {
    const comp = getChaldeanCompound(chaldean.cheiroName.compound);
    const compHdr = `SỐ GHÉP ${chaldean.cheiroName.compound}: ${comp?.symbolName ?? ''}`;
    ctx.fillStyle = '#9B2C16';
    ctx.font = fitFont(ctx, compHdr, innerW - 24, (p) => `bold ${p}px Handjet, VT323, monospace`, 22, 16);
    ctx.fillText(truncateToWidth(ctx, compHdr, innerW - 24), W / 2, bannerY + 34, innerW - 24);
    const compSub = comp ? `${comp.categoryLabelVi} • Hành tinh: ${chaldean.destinyPlanet.western}` : '';
    ctx.fillStyle = '#44121C';
    ctx.font = fitFont(ctx, compSub, innerW - 24, (p) => `${p}px VT323, monospace`, 20, 15);
    ctx.fillText(truncateToWidth(ctx, compSub, innerW - 24), W / 2, bannerY + 64, innerW - 24);
  } else {
    const pyHdr = `KHÍ SẮC NĂM CÁ NHÂN ${py}: ${pyInfo.theme.toUpperCase()}`;
    ctx.fillStyle = '#9B2C16';
    ctx.font = fitFont(ctx, pyHdr, innerW - 24, (p) => `bold ${p}px Handjet, VT323, monospace`, 22, 15);
    ctx.fillText(truncateToWidth(ctx, pyHdr, innerW - 24), W / 2, bannerY + 36, innerW - 24);
    ctx.fillStyle = '#44121C';
    const shortAdvice = pyInfo.advice;
    ctx.font = fitFont(ctx, shortAdvice, innerW - 24, (p) => `${p}px VT323, monospace`, 21, 15);
    ctx.fillText(truncateToWidth(ctx, shortAdvice, innerW - 24), W / 2, bannerY + 66, innerW - 24);
  }

  // Footer Website Watermark (auto-fit so Story 9:16 never clips edges)
  const footerText = `Tra cứu miễn phí & bảo mật tại: ${SITE_CONFIG.siteUrl}`;
  ctx.fillStyle = '#853605';
  ctx.font = fitFont(ctx, footerText, maxTextW, (p) => `${p}px Tiny5, VT323, monospace`, 18, 11);
  ctx.fillText(footerText, W / 2, H - pad - 24);

  return canvas.toDataURL('image/png');
}
