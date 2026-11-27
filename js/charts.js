/**
 * Interactive SVG Kundli Chart Renderers — North Indian (Parashari Diamond)
 * and South Indian (Fixed-Sign Square Grid), with stellium-safe layout,
 * Sanskrit/English notation, degree display, house/rashi cross-highlighting,
 * and standalone SVG / high-DPI PNG export.
 */

import { RASHIS, HOUSE_INFO } from './jyotish.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

// Palette embedded into SVG so standalone exported SVG & PNG match the Royal Observatory UI
const THEME = {
  bg: '#FFFDF8',
  bgLagna: '#FFF3D9',
  bgHover: '#FDE8BF',
  bgActive: '#FAD99C',
  borderOuter: '#1C3B5A',
  borderInner: '#5E7A94',
  borderSubtle: '#D6C7B2',
  inkPrimary: '#16283B',
  inkMuted: '#5C6B7A',
  accent: '#D9431F',
  gold: '#D48A15',
  rashiNum: '#1C6475',
};

/**
 * North Indian 12-house fixed geometry inside a 400x400 coordinate box (offset +10,+10 in 420x420 viewBox).
 * Counter-clockwise from House 1 (top center diamond).
 */
const NORTH_HOUSES = [
  {
    house: 1,
    points: '210,10 110,110 210,210 310,110',
    rashiPos: [210, 190],
    planetBox: { cx: 210, cy: 102, w: 120, h: 92, orient: 'diamond' },
  },
  {
    house: 2,
    points: '10,10 210,10 110,110',
    rashiPos: [110, 93],
    planetBox: { cx: 110, cy: 46, w: 132, h: 52, orient: 'wide' },
  },
  {
    house: 3,
    points: '10,10 110,110 10,210',
    rashiPos: [92, 110],
    planetBox: { cx: 46, cy: 110, w: 56, h: 124, orient: 'tall' },
  },
  {
    house: 4,
    points: '110,110 10,210 110,310 210,210',
    rashiPos: [190, 210],
    planetBox: { cx: 105, cy: 210, w: 116, h: 94, orient: 'diamond' },
  },
  {
    house: 5,
    points: '10,210 110,310 10,410',
    rashiPos: [92, 310],
    planetBox: { cx: 46, cy: 310, w: 56, h: 124, orient: 'tall' },
  },
  {
    house: 6,
    points: '10,410 110,310 210,410',
    rashiPos: [110, 333],
    planetBox: { cx: 110, cy: 374, w: 132, h: 52, orient: 'wide' },
  },
  {
    house: 7,
    points: '210,210 110,310 210,410 310,310',
    rashiPos: [210, 236],
    planetBox: { cx: 210, cy: 318, w: 120, h: 92, orient: 'diamond' },
  },
  {
    house: 8,
    points: '210,410 310,310 410,410',
    rashiPos: [310, 333],
    planetBox: { cx: 310, cy: 374, w: 132, h: 52, orient: 'wide' },
  },
  {
    house: 9,
    points: '410,410 310,310 410,210',
    rashiPos: [328, 310],
    planetBox: { cx: 374, cy: 310, w: 56, h: 124, orient: 'tall' },
  },
  {
    house: 10,
    points: '210,210 310,110 410,210 310,310',
    rashiPos: [230, 210],
    planetBox: { cx: 315, cy: 210, w: 116, h: 94, orient: 'diamond' },
  },
  {
    house: 11,
    points: '410,210 310,110 410,10',
    rashiPos: [328, 110],
    planetBox: { cx: 374, cy: 110, w: 56, h: 124, orient: 'tall' },
  },
  {
    house: 12,
    points: '410,10 310,110 210,10',
    rashiPos: [310, 93],
    planetBox: { cx: 310, cy: 46, w: 132, h: 52, orient: 'wide' },
  },
];

/**
 * South Indian fixed-sign grid coordinates (4x4 outer perimeter, clockwise from Aries at col=1, row=0).
 * Each cell is 100x100 starting at (10 + col*100, 10 + row*100).
 */
const SOUTH_CELLS = [
  { rashiNum: 12, col: 0, row: 0 },
  { rashiNum: 1, col: 1, row: 0 },
  { rashiNum: 2, col: 2, row: 0 },
  { rashiNum: 3, col: 3, row: 0 },
  { rashiNum: 4, col: 3, row: 1 },
  { rashiNum: 5, col: 3, row: 2 },
  { rashiNum: 6, col: 3, row: 3 },
  { rashiNum: 7, col: 2, row: 3 },
  { rashiNum: 8, col: 1, row: 3 },
  { rashiNum: 9, col: 0, row: 3 },
  { rashiNum: 10, col: 0, row: 2 },
  { rashiNum: 11, col: 0, row: 1 },
];

function formatPlanetToken(p, options) {
  const { lang = 'en', showDegrees = true } = options;
  const abbr = lang === 'hi' ? p.abbrHi : lang === 'kn' ? p.abbrKn : p.abbrEn;
  const retroMark = p.isRetrograde && p.id !== 'Rahu' && p.id !== 'Ketu' ? '(R)' : '';
  const combustMark = p.isCombust ? '^' : '';
  const deg = showDegrees && p.degInSign != null ? ` ${String(Math.floor(p.degInSign)).padStart(2, '0')}°` : '';
  return `${abbr}${retroMark}${combustMark}${deg}`;
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Lay out an array of planet items inside a bounding box according to its orientation.
 */
function layoutPlanetsInBox(items, box, options) {
  if (!items.length) return '';
  const n = items.length;
  const { showDegrees = true, lang = 'en' } = options;

  let cols = 2;
  if (box.orient === 'tall') {
    cols = n <= 4 ? 1 : 2;
  } else if (box.orient === 'wide') {
    cols = n <= 2 ? n : n <= 6 ? 3 : 4;
  } else if (box.orient === 'cell') {
    cols = n <= 3 ? 1 : 2;
  } else {
    // diamond
    cols = n <= 2 ? 1 : n <= 6 ? 2 : 3;
  }

  const rows = Math.ceil(n / cols);
  let fontSize = showDegrees ? 11.5 : 13;
  if (lang === 'hi' || lang === 'kn') fontSize = showDegrees ? 10.6 : 12;
  if (box.orient === 'tall' && cols === 2) fontSize = showDegrees ? 9.0 : 10.2;
  if (box.orient === 'wide' && n >= 4) fontSize = showDegrees ? 9.4 : 10.6;
  if (box.orient === 'cell' && n >= 5) fontSize = showDegrees ? 9.6 : 10.8;
  if (n >= 6) fontSize = Math.min(fontSize, 9.2);

  const colSpacing =
    cols === 1
      ? 0
      : Math.min(box.w / cols, showDegrees ? (cols >= 3 ? 42 : 48) : 34);
  const rowSpacing = Math.min(box.h / Math.max(rows, 1), fontSize + 5.5);

  const startY = box.cy - ((rows - 1) * rowSpacing) / 2;

  let svg = '';
  items.forEach((p, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const itemsInRow = r === rows - 1 ? n - r * cols : cols;
    const rowStartX = box.cx - ((itemsInRow - 1) * colSpacing) / 2;
    const x = rowStartX + c * colSpacing;
    const y = startY + r * rowSpacing;

    const label = formatPlanetToken(p, options);
    const weight = p.id === 'Ascendant' ? '700' : '600';
    svg += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${fontSize}" font-weight="${weight}" fill="${p.color}" class="chart-planet-label">${escapeXml(label)}</text>`;
  });

  return svg;
}

/**
 * Render North Indian (Parashari Diamond) SVG string.
 */
export function renderNorthIndianSVG(kundli, chartKey = 'd1', options = {}) {
  const { lang = 'en', showDegrees = true, selectedHouse = null, activeHouse = null } = options;
  const chart = kundli.charts[chartKey] || kundli.charts.d1;
  const lagnaNum = chart.lagnaRashiNum;

  // Group placements by house (1..12)
  const byHouse = new Map();
  for (let h = 1; h <= 12; h++) byHouse.set(h, []);

  // Add Ascendant/Lagna marker subtly in House 1
  const ascLabel = {
    id: 'Ascendant',
    abbrEn: 'Asc',
    abbrHi: 'लग्न',
    abbrKn: 'ಲಗ್ನ',
    color: THEME.accent,
    degInSign: chartKey === 'd1' ? kundli.ascendant.degInSign : null,
    isRetrograde: false,
    isCombust: false,
  };
  if (chartKey === 'chandra') {
    ascLabel.abbrEn = 'Ch';
    ascLabel.abbrHi = 'चं';
    ascLabel.abbrKn = 'ಚಂ';
  }
  byHouse.get(1).push(ascLabel);

  for (const p of chart.placements) {
    byHouse.get(p.chartHouse).push(p);
  }

  let housePolygons = '';
  let houseTexts = '';

  for (const hDef of NORTH_HOUSES) {
    const rashiNum = ((lagnaNum - 1 + (hDef.house - 1)) % 12) + 1;
    const rashi = RASHIS[rashiNum - 1];
    const isLagna = hDef.house === 1;
    const isSelected = selectedHouse === hDef.house;
    const isHovered = activeHouse === hDef.house;

    let fill = isLagna ? THEME.bgLagna : THEME.bg;
    if (isHovered) fill = THEME.bgHover;
    if (isSelected) fill = THEME.bgActive;

    const houseMeta = HOUSE_INFO[hDef.house - 1];
    const aria = `House ${hDef.house} (${houseMeta.sa}): ${rashi.sa} (${rashi.en})`;

    housePolygons += `
      <polygon
        points="${hDef.points}"
        fill="${fill}"
        stroke="${THEME.borderInner}"
        stroke-width="1.25"
        class="chart-region"
        data-style="north"
        data-house="${hDef.house}"
        data-rashi="${rashiNum}"
        role="button"
        tabindex="0"
        aria-label="${escapeXml(aria)}"
      />
    `;

    // Rashi number near inner apex (classic North Indian convention)
    const rashiFill = isLagna ? THEME.accent : THEME.rashiNum;
    houseTexts += `
      <text
        x="${hDef.rashiPos[0]}"
        y="${hDef.rashiPos[1]}"
        text-anchor="middle"
        dominant-baseline="central"
        font-size="11.5"
        font-weight="${isLagna ? '700' : '600'}"
        fill="${rashiFill}"
        class="chart-rashi-num"
        pointer-events="none"
      >${rashiNum}</text>
    `;

    const planetsInHouse = byHouse.get(hDef.house);
    houseTexts += `<g pointer-events="none">${layoutPlanetsInBox(planetsInHouse, hDef.planetBox, { lang, showDegrees })}</g>`;
  }

  const title = lang === 'hi' ? chart.titleHi : lang === 'kn' ? chart.titleKn : chart.titleEn;

  return `
    <svg xmlns="${SVG_NS}" viewBox="0 0 420 420" class="kundli-svg kundli-svg--north" role="img" aria-label="North Indian ${escapeXml(title)}">
      <defs>
        <style>
          .kundli-svg text { font-family: 'Plus Jakarta Sans', 'Noto Serif Devanagari', 'Noto Serif Kannada', system-ui, sans-serif; }
          .kundli-svg .chart-rashi-num { font-family: 'JetBrains Mono', monospace; }
          .kundli-svg .chart-region { cursor: pointer; transition: fill 150ms ease; }
          .kundli-svg .chart-region:focus { outline: none; }
        </style>
      </defs>
      <!-- Outer decorative parchment frame -->
      <rect x="3" y="3" width="414" height="414" rx="4" fill="${THEME.bg}" stroke="${THEME.borderSubtle}" stroke-width="1"/>
      <rect x="10" y="10" width="400" height="400" fill="${THEME.bg}" stroke="${THEME.borderOuter}" stroke-width="2"/>

      <!-- 12 House Polygons -->
      <g class="chart-houses">
        ${housePolygons}
      </g>

      <!-- Crisp structural North Indian lines on top -->
      <g pointer-events="none" fill="none">
        <rect x="10" y="10" width="400" height="400" stroke="${THEME.borderOuter}" stroke-width="2"/>
        <line x1="10" y1="10" x2="410" y2="410" stroke="${THEME.borderOuter}" stroke-width="1.35"/>
        <line x1="410" y1="10" x2="10" y2="410" stroke="${THEME.borderOuter}" stroke-width="1.35"/>
        <polygon points="210,10 10,210 210,410 410,210" stroke="${THEME.borderOuter}" stroke-width="1.5"/>
        <!-- Subtle brass corner diamonds -->
        <circle cx="210" cy="210" r="2.2" fill="${THEME.gold}"/>
      </g>

      <!-- Rashi numbers & Planets -->
      <g class="chart-labels">
        ${houseTexts}
      </g>
    </svg>
  `.trim();
}

/**
 * Render South Indian (Fixed-Sign Square Grid) SVG string.
 */
export function renderSouthIndianSVG(kundli, chartKey = 'd1', options = {}) {
  const { lang = 'en', showDegrees = true, selectedHouse = null, activeHouse = null } = options;
  const chart = kundli.charts[chartKey] || kundli.charts.d1;
  const lagnaNum = chart.lagnaRashiNum;

  // Group placements by Rashi (1..12)
  const byRashi = new Map();
  for (let r = 1; r <= 12; r++) byRashi.set(r, []);

  for (const p of chart.placements) {
    byRashi.get(p.chartRashiNum).push(p);
  }

  let cellsSvg = '';
  let labelsSvg = '';

  for (const cell of SOUTH_CELLS) {
    const x = 10 + cell.col * 100;
    const y = 10 + cell.row * 100;
    const rashi = RASHIS[cell.rashiNum - 1];
    const houseNum = ((cell.rashiNum - lagnaNum + 12) % 12) + 1;
    const isLagna = cell.rashiNum === lagnaNum;
    const isSelected = selectedHouse === houseNum;
    const isHovered = activeHouse === houseNum;

    let fill = isLagna ? THEME.bgLagna : THEME.bg;
    if (isHovered) fill = THEME.bgHover;
    if (isSelected) fill = THEME.bgActive;

    const houseMeta = HOUSE_INFO[houseNum - 1];
    const aria = `${rashi.sa} (${rashi.en}) — House ${houseNum} (${houseMeta.sa})`;

    cellsSvg += `
      <rect
        x="${x}"
        y="${y}"
        width="100"
        height="100"
        fill="${fill}"
        stroke="${THEME.borderOuter}"
        stroke-width="1.35"
        class="chart-region"
        data-style="south"
        data-house="${houseNum}"
        data-rashi="${cell.rashiNum}"
        role="button"
        tabindex="0"
        aria-label="${escapeXml(aria)}"
      />
    `;

    // Traditional South Indian double diagonal line in top-left corner of Lagna cell
    if (isLagna) {
      const lagnaTag =
        lang === 'hi'
          ? 'लग्न'
          : lang === 'kn'
          ? chartKey === 'chandra'
            ? 'ಚಂ'
            : 'ಲಗ್ನ'
          : chartKey === 'chandra'
          ? 'Ch'
          : 'Asc';
      labelsSvg += `
        <g pointer-events="none">
          <line x1="${x}" y1="${y + 24}" x2="${x + 24}" y2="${y}" stroke="${THEME.accent}" stroke-width="1.5"/>
          <line x1="${x}" y1="${y + 30}" x2="${x + 30}" y2="${y}" stroke="${THEME.accent}" stroke-width="1.2"/>
          <text x="${x + 24}" y="${y + 15}" font-size="9.2" font-weight="700" fill="${THEME.accent}">${escapeXml(lagnaTag)}</text>
        </g>
      `;
    } else {
      const signShort = lang === 'hi' ? rashi.hi : lang === 'kn' ? rashi.kn : rashi.shortSa;
      labelsSvg += `
        <text x="${x + 6}" y="${y + 14}" font-size="8.4" font-weight="500" fill="${THEME.inkMuted}" pointer-events="none">${escapeXml(signShort)}</text>
      `;
    }

    // Subtle house number in top-right corner for effortless North/South cross-reading
    labelsSvg += `
      <text x="${x + 94}" y="${y + 14}" text-anchor="end" font-size="8.8" font-weight="600" fill="${isLagna ? THEME.accent : THEME.rashiNum}" class="chart-rashi-num" pointer-events="none">H${houseNum}</text>
    `;

    // Planets placed inside this Rashi cell
    const planetsHere = byRashi.get(cell.rashiNum);
    const box = { cx: x + 50, cy: y + 58, w: 88, h: 68, orient: 'cell' };
    labelsSvg += `<g pointer-events="none">${layoutPlanetsInBox(planetsHere, box, { lang, showDegrees })}</g>`;
  }

  // Center 2x2 info box metadata
  const title = lang === 'hi' ? chart.titleHi : lang === 'kn' ? chart.titleKn : chart.titleEn;
  const nativeName = (kundli.meta.name || 'Native').slice(0, 22);
  const dateStr = `${String(kundli.meta.day).padStart(2, '0')}/${String(kundli.meta.month).padStart(2, '0')}/${kundli.meta.year}`;
  const timeStr = `${String(kundli.meta.hour).padStart(2, '0')}:${String(kundli.meta.minute).padStart(2, '0')}`;
  const placeShort = (kundli.meta.place || '').split(',')[0].slice(0, 22);
  const lagnaName = lang === 'hi' ? chart.lagnaRashi.hi : lang === 'kn' ? chart.lagnaRashi.kn : chart.lagnaRashi.sa;
  const moonObj = kundli.planets.find((p) => p.id === 'Moon');
  const moonName = lang === 'hi' ? moonObj.rashi.hi : lang === 'kn' ? moonObj.rashi.kn : moonObj.rashi.sa;
  const nakName = lang === 'hi' ? moonObj.nakshatra.hi : lang === 'kn' ? moonObj.nakshatra.kn : moonObj.nakshatra.name;
  const lagnaLbl = lang === 'hi' ? 'लग्न: ' : lang === 'kn' ? 'ಲಗ್ನ: ' : 'Lagna: ';
  const rashiLbl = lang === 'hi' ? 'राशि: ' : lang === 'kn' ? 'ರಾಶಿ: ' : 'Rashi: ';

  return `
    <svg xmlns="${SVG_NS}" viewBox="0 0 420 420" class="kundli-svg kundli-svg--south" role="img" aria-label="South Indian ${escapeXml(title)}">
      <defs>
        <style>
          .kundli-svg text { font-family: 'Plus Jakarta Sans', 'Noto Serif Devanagari', 'Noto Serif Kannada', system-ui, sans-serif; }
          .kundli-svg .chart-serif { font-family: 'Cormorant Garamond', 'Noto Serif Devanagari', 'Noto Serif Kannada', Georgia, serif; }
          .kundli-svg .chart-rashi-num { font-family: 'JetBrains Mono', monospace; }
          .kundli-svg .chart-region { cursor: pointer; transition: fill 150ms ease; }
          .kundli-svg .chart-region:focus { outline: none; }
        </style>
      </defs>
      <!-- Outer decorative parchment frame -->
      <rect x="3" y="3" width="414" height="414" rx="4" fill="${THEME.bg}" stroke="${THEME.borderSubtle}" stroke-width="1"/>
      <rect x="10" y="10" width="400" height="400" fill="${THEME.bg}" stroke="${THEME.borderOuter}" stroke-width="2"/>

      <!-- 12 Perimeter Rashi Cells -->
      <g class="chart-cells">
        ${cellsSvg}
      </g>

      <!-- Center 2x2 Sacred Metadata Block -->
      <g pointer-events="none">
        <rect x="110" y="110" width="200" height="200" fill="${THEME.bg}" stroke="${THEME.borderOuter}" stroke-width="1.5"/>
        <rect x="116" y="116" width="188" height="188" fill="none" stroke="${THEME.borderSubtle}" stroke-width="0.9"/>

        <text x="210" y="144" text-anchor="middle" font-size="13.5" font-weight="700" fill="${THEME.accent}" class="chart-serif">${escapeXml(title)}</text>
        <line x1="158" y1="154" x2="262" y2="154" stroke="${THEME.borderSubtle}" stroke-width="0.9"/>

        <text x="210" y="176" text-anchor="middle" font-size="12.5" font-weight="600" fill="${THEME.inkPrimary}">${escapeXml(nativeName)}</text>
        <text x="210" y="196" text-anchor="middle" font-size="10.5" fill="${THEME.inkMuted}" class="chart-rashi-num">${escapeXml(dateStr)} · ${escapeXml(timeStr)}</text>
        <text x="210" y="213" text-anchor="middle" font-size="10.5" fill="${THEME.inkMuted}">${escapeXml(placeShort)}</text>

        <line x1="170" y1="228" x2="250" y2="228" stroke="${THEME.borderSubtle}" stroke-width="0.8"/>

        <text x="210" y="248" text-anchor="middle" font-size="10.5" fill="${THEME.inkPrimary}">
          <tspan fill="${THEME.inkMuted}">${escapeXml(lagnaLbl)}</tspan>
          <tspan font-weight="600">${escapeXml(lagnaName)}</tspan>
        </text>
        <text x="210" y="266" text-anchor="middle" font-size="10.5" fill="${THEME.inkPrimary}">
          <tspan fill="${THEME.inkMuted}">${escapeXml(rashiLbl)}</tspan>
          <tspan font-weight="600">${escapeXml(moonName)}</tspan>
        </text>
        <text x="210" y="284" text-anchor="middle" font-size="9.6" fill="${THEME.gold}">${escapeXml(nakName)} (P${moonObj.pada})</text>
      </g>

      <!-- Outer crisp border -->
      <rect x="10" y="10" width="400" height="400" fill="none" stroke="${THEME.borderOuter}" stroke-width="2" pointer-events="none"/>

      <!-- Cell Labels & Planets -->
      <g class="chart-labels">
        ${labelsSvg}
      </g>
    </svg>
  `.trim();
}

/**
 * Download an SVG string as a standalone .svg file.
 */
export function downloadSVG(svgMarkup, filename) {
  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Rasterize an SVG string to a crisp 1260x1260 (3x) PNG and trigger download.
 */
export function downloadPNG(svgMarkup, filename) {
  const size = 1260;
  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = THEME.bg;
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, 0, 0, size, size);
    URL.revokeObjectURL(url);

    canvas.toBlob((pngBlob) => {
      if (!pngBlob) return;
      const pngUrl = URL.createObjectURL(pngBlob);
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
    }, 'image/png');
  };
  img.src = url;
}
