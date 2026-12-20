import type { ChaldeanResult, Grid3x3Data, PeakCycle } from '../engines';

export type ArtifactRhythm = 'live' | 'glint';

/**
 * Stardew-inspired 24x24 x 6-frame numerology artifact spritesheets (compiled via pixelsrc).
 * Rendered at exact integer UI pixel scale: 72x72 desktop (3x) / 48x48 mobile (2x).
 */
export const ARTIFACT_SPECS: Record<string, { rhythm: ArtifactRhythm }> = {
  '0': { rhythm: 'glint' },
  '1': { rhythm: 'live' },
  '2': { rhythm: 'glint' },
  '3': { rhythm: 'glint' },
  '4': { rhythm: 'glint' },
  '5': { rhythm: 'live' },
  '6': { rhythm: 'live' },
  '7': { rhythm: 'glint' },
  '8': { rhythm: 'live' },
  '9': { rhythm: 'live' },
  '10': { rhythm: 'live' },
  '11': { rhythm: 'glint' },
  '22': { rhythm: 'glint' },
  '33': { rhythm: 'live' },
};

export function renderArtifactSvg(value: number | string, sizePx?: number): string {
  const rawKey = String(value).replace('/4', '');
  const key = rawKey in ARTIFACT_SPECS ? rawKey : '1';
  const { rhythm } = ARTIFACT_SPECS[key];
  const sizeStyle = sizePx ? ` style="--bn-art-size:${sizePx}px"` : '';
  return `<span class="bn-artifact-stage" data-artifact="${key}" data-art-rhythm="${rhythm}"${sizeStyle} aria-hidden="true"><img src="./artifacts/artifact-${key}-sheet.png" alt="" class="bn-artifact-strip sdv-pixelated" width="144" height="24" decoding="async" /></span>`;
}

/**
 * Render Pythagorean 3x3 Chart (Phillips layout: top 3-6-9, mid 2-5-8, bot 1-4-7)
 * with highlighted Strength Arrows (green) and Empty Arrows (dashed terracotta).
 */
export function renderGrid3x3Svg(grid: Grid3x3Data, caption = 'Biểu đồ 3×3'): string {
  const layout = [
    [3, 6, 9],
    [2, 5, 8],
    [1, 4, 7],
  ];
  const cell = 64;
  const pad = 16;
  const size = pad * 2 + cell * 3;

  const coordOf = (digit: number): [number, number] => {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (layout[r][c] === digit) {
          return [pad + c * cell + cell / 2, pad + r * cell + cell / 2];
        }
      }
    }
    return [0, 0];
  };

  const arrowLines = [
    ...grid.strengthArrows.map((a) => {
      const [x1, y1] = coordOf(a.digits[0]);
      const [x2, y2] = coordOf(a.digits[2]);
      return `
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#48B221" stroke-width="5" stroke-opacity="0.55" stroke-linecap="square"/>
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="bn-flow-line bn-flow-strength"/>
      `;
    }),
    ...grid.weaknessArrows.map((a) => {
      const [x1, y1] = coordOf(a.digits[0]);
      const [x2, y2] = coordOf(a.digits[2]);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#D43200" stroke-width="3" stroke-dasharray="6 6" stroke-opacity="0.6" stroke-linecap="square"/>`;
    }),
  ].join('');

  const cellBoxes: string[] = [];
  const cellLabels: string[] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const d = layout[r][c];
      const cnt = grid.counts[d] ?? 0;
      const x = pad + c * cell;
      const y = pad + r * cell;
      const isIso = grid.isolatedNumbers.includes(d);
      const fill = cnt > 0 ? '#FFE5BA' : '#D68F54';
      const label = cnt > 0 ? String(d).repeat(Math.min(cnt, 5)) + (cnt > 5 ? '+' : '') : '·';
      const fontSize = cnt >= 5 ? 16 : cnt === 4 ? 18 : cnt === 3 ? 22 : 26;

      cellBoxes.push(`
        <rect x="${x + 2}" y="${y + 2}" width="${cell - 4}" height="${cell - 4}" fill="${fill}" stroke="#5B2B2A" stroke-width="3"/>
        ${isIso ? `<rect x="${x + 6}" y="${y + 6}" width="${cell - 12}" height="${cell - 12}" fill="none" stroke="#D43200" stroke-width="2" stroke-dasharray="4 3"/>` : ''}
      `);
      cellLabels.push(`
        <text x="${x + 8}" y="${y + 15}" font-family="Tiny5, monospace" font-size="10" fill="#853605">${d}</text>
        <text x="${x + cell / 2}" y="${y + cell / 2 + 10}" text-anchor="middle" font-family="Handjet, VT323, monospace" font-weight="700" font-size="${fontSize}" fill="${cnt > 0 ? '#44121C' : '#965C3A'}"${cnt > 0 ? ' stroke="#FFE5BA" stroke-width="3" paint-order="stroke"' : ''}>${label}</text>
      `);
    }
  }

  return `
    <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" class="chart-svg" shape-rendering="crispEdges" role="img" aria-label="${caption}">
      <rect x="2" y="2" width="${size - 4}" height="${size - 4}" fill="#FFD284" stroke="#44121C" stroke-width="4"/>
      ${cellBoxes.join('')}
      ${arrowLines}
      ${cellLabels.join('')}
    </svg>
  `;
}

/**
 * Render Chaldean Lo Shu Grid (4-9-2 / 3-5-7 / 8-1-6) with Golden & Silver Yog highlights.
 */
export function renderLoShuSvg(loShu: ChaldeanResult['loShu']): string {
  const layout = [
    [4, 9, 2],
    [3, 5, 7],
    [8, 1, 6],
  ];
  const cell = 64;
  const pad = 16;
  const size = pad * 2 + cell * 3;

  const coordOf = (digit: number): [number, number] => {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (layout[r][c] === digit) {
          return [pad + c * cell + cell / 2, pad + r * cell + cell / 2];
        }
      }
    }
    return [0, 0];
  };

  const lines = loShu.planes
    .filter((p) => p.complete)
    .map((p) => {
      const [x1, y1] = coordOf(p.digits[0]);
      const [x2, y2] = coordOf(p.digits[2]);
      const color = p.id === '4-5-6' ? '#F7BA00' : p.id === '2-5-8' ? '#63A8FF' : '#48B221';
      return `
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="5" stroke-opacity="0.58" stroke-linecap="square"/>
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="bn-flow-line bn-flow-yog"/>
      `;
    })
    .join('');

  const cellBoxes: string[] = [];
  const cellLabels: string[] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const d = layout[r][c];
      const cnt = loShu.counts[d] ?? 0;
      const x = pad + c * cell;
      const y = pad + r * cell;
      const fill = cnt > 0 ? '#FFE5BA' : '#D68F54';
      const label = cnt > 0 ? String(d).repeat(Math.min(cnt, 5)) : '·';
      const fontSize = cnt >= 5 ? 16 : cnt === 4 ? 18 : cnt === 3 ? 22 : 26;

      cellBoxes.push(
        `<rect x="${x + 2}" y="${y + 2}" width="${cell - 4}" height="${cell - 4}" fill="${fill}" stroke="#5B2B2A" stroke-width="3"/>`
      );
      cellLabels.push(`
        <text x="${x + 8}" y="${y + 15}" font-family="Tiny5, monospace" font-size="10" fill="#853605">${d}</text>
        <text x="${x + cell / 2}" y="${y + cell / 2 + 10}" text-anchor="middle" font-family="Handjet, VT323, monospace" font-weight="700" font-size="${fontSize}" fill="${cnt > 0 ? '#44121C' : '#965C3A'}"${cnt > 0 ? ' stroke="#FFE5BA" stroke-width="3" paint-order="stroke"' : ''}>${label}</text>
      `);
    }
  }

  return `
    <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" class="chart-svg" shape-rendering="crispEdges" role="img" aria-label="Lưới Lạc Thư Lo Shu Grid">
      <rect x="2" y="2" width="${size - 4}" height="${size - 4}" fill="#FFD284" stroke="#44121C" stroke-width="4"/>
      ${cellBoxes.join('')}
      ${lines}
      ${cellLabels.join('')}
    </svg>
  `;
}

/**
 * Render 4-Peak Pyramid SVG (used for both Phillips Pyramids and Modern Pinnacles).
 */
export function renderPyramidSvg(peaks: PeakCycle[], label = 'Kim Tự Tháp 4 Đỉnh Cao'): string {
  const [p1, p2, p3, p4] = peaks;
  const w = 540;
  const h = 284;

  return `
    <svg viewBox="0 0 ${w} ${h}" class="chart-svg chart-svg--wide" shape-rendering="crispEdges" role="img" aria-label="${label}">
      <rect x="2" y="2" width="${w - 4}" height="${h - 4}" fill="#FFE4B3" stroke="#44121C" stroke-width="4"/>
      <!-- Pyramid structure lines (centered at x=270, kept well clear of side labels) -->
      <polyline points="122,230 270,38 418,230" fill="none" stroke="#853605" stroke-width="3"/>
      <line x1="122" y1="230" x2="270" y2="38" class="bn-flow-line bn-flow-pyramid"/>
      <line x1="418" y1="230" x2="270" y2="38" class="bn-flow-line bn-flow-pyramid"/>
      <polyline points="172,230 270,106 368,230" fill="none" stroke="#B14E05" stroke-width="3"/>
      <polyline points="122,230 196,166 270,230 344,166 418,230" fill="none" stroke="#DC7B05" stroke-width="3"/>
      <line x1="100" y1="230" x2="440" y2="230" stroke="#44121C" stroke-width="3"/>

      <!-- Peak 4 (Top) -->
      <rect x="242" y="18" width="56" height="36" fill="#FA9305" stroke="#44121C" stroke-width="3"/>
      <text x="270" y="44" text-anchor="middle" font-family="Handjet, monospace" font-weight="700" font-size="26" fill="#44121C">${p4.display}</text>
      <text x="310" y="42" font-family="VT323, monospace" font-size="21" fill="#44121C">Đỉnh 4 (${p4.peakAge}t • ${p4.peakYear})</text>

      <!-- Peak 3 -->
      <rect x="242" y="86" width="56" height="34" fill="#FFD284" stroke="#44121C" stroke-width="3"/>
      <text x="270" y="111" text-anchor="middle" font-family="Handjet, monospace" font-weight="700" font-size="24" fill="#44121C">${p3.display}</text>
      <text x="342" y="109" font-family="VT323, monospace" font-size="21" fill="#44121C">Đỉnh 3 (${p3.peakAge}t • ${p3.peakYear})</text>

      <!-- Peak 1 (Left — full Vietnamese label, never abbreviated) -->
      <rect x="168" y="148" width="56" height="34" fill="#FFF0BA" stroke="#44121C" stroke-width="3"/>
      <text x="196" y="173" text-anchor="middle" font-family="Handjet, monospace" font-weight="700" font-size="24" fill="#44121C">${p1.display}</text>
      <text x="16" y="160" font-family="VT323, monospace" font-size="21" fill="#44121C">Đỉnh 1: ${p1.peakAge}t</text>
      <text x="16" y="182" font-family="VT323, monospace" font-size="20" fill="#853605">(Năm ${p1.peakYear})</text>

      <!-- Peak 2 (Right — full Vietnamese label, never abbreviated) -->
      <rect x="316" y="148" width="56" height="34" fill="#FFF0BA" stroke="#44121C" stroke-width="3"/>
      <text x="344" y="173" text-anchor="middle" font-family="Handjet, monospace" font-weight="700" font-size="24" fill="#44121C">${p2.display}</text>
      <text x="524" y="160" text-anchor="end" font-family="VT323, monospace" font-size="21" fill="#44121C">Đỉnh 2: ${p2.peakAge}t</text>
      <text x="524" y="182" text-anchor="end" font-family="VT323, monospace" font-size="20" fill="#853605">(Năm ${p2.peakYear})</text>

      <text x="270" y="262" text-anchor="middle" font-family="VT323, monospace" font-size="21" fill="#5B2B2A">4 giai đoạn trưởng thành (mỗi chu kỳ giữa 9 năm)</text>
    </svg>
  `;
}

/**
 * Render 9-Year Personal Year Wave SVG (stepped pixel bar/node chart).
 */
export function renderWave9Svg(wave: Array<{ year: number; personalYear: number; isCurrent: boolean }>): string {
  const w = 500;
  const h = 212;
  const padX = 34;
  const baseY = 164;
  const stepX = (w - padX * 2) / Math.max(1, wave.length - 1);

  const pts = wave.map((item, idx) => {
    const x = Math.round(padX + idx * stepX);
    // Keep Year 1 clearly floating above baseY (bottom edge 154 vs baseY 164) and Year 9 cleanly below top rim
    const y = Math.round(baseY - 12 - item.personalYear * 12);
    return { ...item, x, y };
  });

  const poly = pts.map((p) => `${p.x},${p.y}`).join(' ');

  const nodes = pts
    .map((p) => {
      const boxFill = p.isCurrent ? '#FA9305' : '#FFD284';
      const stroke = p.isCurrent ? '#44121C' : '#853605';
      return `
        <line x1="${p.x}" y1="${p.y}" x2="${p.x}" y2="${baseY}" stroke="#E4AE6E" stroke-width="2" stroke-dasharray="3 3"/>
        <rect x="${p.x - 14}" y="${p.y - 14}" width="28" height="28" fill="${boxFill}" stroke="${stroke}" stroke-width="${p.isCurrent ? 3 : 2}" ${p.isCurrent ? 'class="bn-node-current"' : ''}/>
        <text x="${p.x}" y="${p.y + 7}" text-anchor="middle" font-family="Handjet, monospace" font-weight="700" font-size="20" fill="#44121C">${p.personalYear}</text>
        ${p.isCurrent ? `<rect x="${p.x - 22}" y="${baseY + 8}" width="44" height="24" fill="#FA9305" stroke="#44121C" stroke-width="2"/>` : ''}
        <text x="${p.x}" y="${baseY + 26}" text-anchor="middle" font-family="VT323, monospace" font-size="20" fill="${p.isCurrent ? '#44121C' : '#5B2B2A'}">${p.year}</text>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" class="chart-svg chart-svg--wide" shape-rendering="crispEdges" role="img" aria-label="Biểu đồ sóng 9 năm cá nhân">
      <rect x="2" y="2" width="${w - 4}" height="${h - 4}" fill="#FFE4B3" stroke="#44121C" stroke-width="4"/>
      <line x1="16" y1="${baseY}" x2="${w - 16}" y2="${baseY}" stroke="#853605" stroke-width="2"/>
      <polyline points="${poly}" fill="none" stroke="#B14E05" stroke-width="4"/>
      <polyline points="${poly}" class="bn-flow-line bn-flow-wave"/>
      ${nodes}
    </svg>
  `;
}
