/**
 * AstroKundli — Main Application Controller
 */

import { generateJanamKundli, RASHIS, HOUSE_INFO, GRAHAS } from './jyotish.js';
import { generateClassicalAnalysis } from './predictions.js';
import { answerAstroQuestion } from './oracle.js';
import {
  renderNorthIndianSVG,
  renderSouthIndianSVG,
  downloadSVG,
  downloadPNG,
} from './charts.js';
import {
  CITIES,
  formatCityLabel,
  searchLocalCities,
  searchRemoteCities,
} from './cities.js';

const STORAGE_KEY = 'astrokundli:lastBirthInput:v1';

const PRESETS = {
  'sample-delhi': {
    name: 'Aarav Sharma',
    date: '1995-07-18',
    time: '09:42:00',
    place: 'New Delhi, Delhi, India',
    lat: 28.6139,
    lon: 77.2090,
    tz: 5.5,
    ayanamsha: 'lahiri',
    nodeType: 'mean',
  },
  'sample-chennai': {
    name: 'Meenakshi Iyer',
    date: '1998-11-24',
    time: '06:18:00',
    place: 'Chennai, Tamil Nadu, India',
    lat: 13.0827,
    lon: 80.2707,
    tz: 5.5,
    ayanamsha: 'lahiri',
    nodeType: 'mean',
  },
  'india-1947': {
    name: 'India Independence',
    date: '1947-08-15',
    time: '00:00:00',
    place: 'New Delhi, Delhi, India',
    lat: 28.6139,
    lon: 77.2090,
    tz: 5.5,
    ayanamsha: 'lahiri',
    nodeType: 'mean',
  },
};

const state = {
  kundli: null,
  analysis: null,
  qaHistory: [],
  currentView: 'home', // 'home' | 'analysis' | 'predictions' | 'planets' | 'dasha' | 'panchang' | 'yogas'
  chatOpen: false,
  chartStyle: 'both', // 'both' | 'north' | 'south'
  varga: 'd1',        // 'd1' | 'd9' | 'chandra' | 'd10'
  lang: 'en',         // 'en' | 'hi' | 'kn'
  showDegrees: true,
  selectedHouse: 1,
  hoveredHouse: null,
  lastNorthSvg: '',
  lastSouthSvg: '',
};

// DOM References
const els = {
  brandHomeLink: document.getElementById('brand-home-link'),
  viewHome: document.getElementById('view-home'),
  subpageShell: document.getElementById('subpage-shell'),
  subpageContext: document.getElementById('subpage-context'),
  btnBackHome: document.getElementById('btn-back-home'),

  form: document.getElementById('kundli-form'),
  inputName: document.getElementById('input-name'),
  inputDate: document.getElementById('input-date'),
  inputTime: document.getElementById('input-time'),
  inputPlace: document.getElementById('input-place'),
  inputLat: document.getElementById('input-lat'),
  inputLon: document.getElementById('input-lon'),
  inputTz: document.getElementById('input-tz'),
  inputAyanamsha: document.getElementById('input-ayanamsha'),
  inputNodes: document.getElementById('input-nodes'),
  cityList: document.getElementById('city-suggestions'),
  coordReadout: document.getElementById('coord-readout'),
  btnToggleAdv: document.getElementById('btn-toggle-advanced'),
  advGrid: document.getElementById('advanced-settings'),
  formError: document.getElementById('form-error'),

  btnNow: document.getElementById('btn-now'),
  btnPrint: document.getElementById('btn-print'),
  langEn: document.getElementById('lang-en'),
  langHi: document.getElementById('lang-hi'),
  langKn: document.getElementById('lang-kn'),
  toggleDegrees: document.getElementById('toggle-degrees'),

  sumLagna: document.getElementById('sum-lagna'),
  sumLagnaMeta: document.getElementById('sum-lagna-meta'),
  sumRashi: document.getElementById('sum-rashi'),
  sumRashiMeta: document.getElementById('sum-rashi-meta'),
  sumNakshatra: document.getElementById('sum-nakshatra'),
  sumNakshatraMeta: document.getElementById('sum-nakshatra-meta'),
  sumDasha: document.getElementById('sum-dasha'),
  sumDashaMeta: document.getElementById('sum-dasha-meta'),

  chartsGrid: document.getElementById('charts-grid'),
  colNorth: document.getElementById('col-north'),
  colSouth: document.getElementById('col-south'),
  northTitle: document.getElementById('north-chart-title'),
  southTitle: document.getElementById('south-chart-title'),
  northContainer: document.getElementById('north-chart-container'),
  southContainer: document.getElementById('south-chart-container'),
  inspector: document.getElementById('house-inspector'),
  ayanamshaFootnote: document.getElementById('ayanamsha-footnote'),

  exportNorthSvg: document.getElementById('export-north-svg'),
  exportNorthPng: document.getElementById('export-north-png'),
  exportSouthSvg: document.getElementById('export-south-svg'),
  exportSouthPng: document.getElementById('export-south-png'),

  analysisContainer: document.getElementById('analysis-container'),
  strengthContainer: document.getElementById('strength-container'),
  predictionsContainer: document.getElementById('predictions-container'),
  planetsTbody: document.getElementById('planets-tbody'),
  dashaContainer: document.getElementById('dasha-container'),
  panchangContainer: document.getElementById('panchang-container'),
  yogasContainer: document.getElementById('yogas-container'),
  printCover: document.getElementById('print-cover'),
  printBanner: document.getElementById('print-banner'),
  printVargas: document.getElementById('print-vargas'),

  chatFab: document.getElementById('chat-fab'),
  chatWindow: document.getElementById('chat-window'),
  chatSubtitle: document.getElementById('chat-subtitle'),
  chatMessages: document.getElementById('chat-messages'),
  chatQuickBar: document.getElementById('chat-quick-bar'),
  chatForm: document.getElementById('chat-form'),
  chatInput: document.getElementById('chat-input'),
  chatCloseBtn: document.getElementById('chat-close-btn'),
  chatClearBtn: document.getElementById('chat-clear-btn'),

  printModal: document.getElementById('print-modal'),
  printModalTitle: document.getElementById('print-modal-title'),
  printModalContext: document.getElementById('print-modal-context'),
  printModalClose: document.getElementById('print-modal-close'),
  printModalCancel: document.getElementById('print-modal-cancel'),
  printStepSelect: document.getElementById('print-step-select'),
  printStepSupport: document.getElementById('print-step-support'),
  btnPrintChart: document.getElementById('btn-print-chart'),
  btnPrintFull: document.getElementById('btn-print-full'),
  btnSupportBack: document.getElementById('btn-support-back'),
  printSkipCountdown: document.getElementById('print-skip-countdown'),
  printSkipCountdownText: document.getElementById('print-skip-countdown-text'),
  printSkipProgress: document.getElementById('print-skip-progress'),
  btnSkipToPrint: document.getElementById('btn-skip-to-print'),
  printActiveBadge: document.getElementById('print-active-badge'),
  printActiveTitle: document.getElementById('print-active-title'),
  printActiveDesc: document.getElementById('print-active-desc'),
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatUtcOffset(hours) {
  const sign = hours >= 0 ? '+' : '-';
  const abs = Math.abs(hours);
  const h = Math.floor(abs);
  const m = Math.round((abs - h) * 60);
  return `UTC${sign}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function updateCoordReadout() {
  const lat = parseFloat(els.inputLat.value);
  const lon = parseFloat(els.inputLon.value);
  const tz = parseFloat(els.inputTz.value);
  const ayMap = {
    lahiri: 'Lahiri Ayanamsha',
    raman: 'B.V. Raman Ayanamsha',
    kp: 'KP Ayanamsha',
    true_citra: 'True Citra Ayanamsha',
  };
  const latStr = Number.isFinite(lat) ? `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'}` : '—';
  const lonStr = Number.isFinite(lon) ? `${Math.abs(lon).toFixed(4)}° ${lon >= 0 ? 'E' : 'W'}` : '—';
  const tzStr = Number.isFinite(tz) ? formatUtcOffset(tz) : 'UTC+05:30';
  const ayLabel = ayMap[els.inputAyanamsha.value] || 'Lahiri Ayanamsha';
  els.coordReadout.textContent = `${latStr}, ${lonStr} · ${tzStr} · ${ayLabel}`;
}

function populateForm(data) {
  els.inputName.value = data.name || '';
  els.inputDate.value = data.date;
  els.inputTime.value = data.time;
  els.inputPlace.value = data.place;
  els.inputLat.value = Number(data.lat).toFixed(4);
  els.inputLon.value = Number(data.lon).toFixed(4);
  els.inputTz.value = data.tz;
  els.inputAyanamsha.value = data.ayanamsha || 'lahiri';
  els.inputNodes.value = data.nodeType || 'mean';
  updateCoordReadout();
}

function readFormInput() {
  const dateVal = els.inputDate.value;
  const timeVal = els.inputTime.value;
  if (!dateVal || !timeVal) {
    throw new Error('Please provide both Date of Birth and Time of Birth.');
  }

  const [year, month, day] = dateVal.split('-').map(Number);
  const timeParts = timeVal.split(':').map(Number);
  const hour = timeParts[0] || 0;
  const minute = timeParts[1] || 0;
  const second = timeParts[2] || 0;

  const lat = parseFloat(els.inputLat.value);
  const lon = parseFloat(els.inputLon.value);
  const tz = parseFloat(els.inputTz.value);

  if (!Number.isFinite(lat) || lat < -66 || lat > 66) {
    throw new Error('Latitude must be between -66° and +66°.');
  }
  if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
    throw new Error('Longitude must be between -180° and +180°.');
  }
  if (!Number.isFinite(tz) || tz < -12 || tz > 14) {
    throw new Error('UTC offset must be between -12 and +14 hours.');
  }

  return {
    name: els.inputName.value.trim() || 'Native',
    date: dateVal,
    time: timeVal,
    place: els.inputPlace.value.trim() || 'New Delhi, India',
    year,
    month,
    day,
    hour,
    minute,
    second,
    lat,
    lon,
    tzOffset: tz,
    tz,
    ayanamsha: els.inputAyanamsha.value,
    nodeType: els.inputNodes.value,
  };
}

function showError(msg) {
  if (!msg) {
    els.formError.textContent = '';
    els.formError.classList.remove('is-visible');
  } else {
    els.formError.textContent = msg;
    els.formError.classList.add('is-visible');
  }
}

/* ==========================================================================
   Rendering Functions
   ========================================================================== */

function renderSummaryRibbon() {
  const k = state.kundli;
  if (!k) return;

  const moon = k.planets.find((p) => p.id === 'Moon');
  const asc = k.ascendant;
  const lang = state.lang;
  const rashiLabel = (r) =>
    lang === 'hi'
      ? `${r.hi} (${r.sa})`
      : lang === 'kn'
      ? `${r.kn} (${r.sa})`
      : `${r.sa} (${r.en})`;
  const grahaLabel = (p) =>
    lang === 'hi'
      ? `${p.hi} (${p.en})`
      : lang === 'kn'
      ? `${p.kn} (${p.en})`
      : `${p.en} (${p.sa})`;
  const nakLabel = (n) => (lang === 'hi' ? n.hi : lang === 'kn' ? n.kn : n.name);

  els.sumLagna.textContent = rashiLabel(asc.rashi);
  els.sumLagnaMeta.textContent = `${asc.degFormatted} · Lord: ${asc.rashi.lord}`;

  els.sumRashi.textContent = rashiLabel(moon.rashi);
  els.sumRashiMeta.textContent = `${moon.degFormatted} · Lord: ${moon.rashi.lord}`;

  els.sumNakshatra.textContent =
    lang === 'hi'
      ? `${moon.nakshatra.hi} (पाद ${moon.pada})`
      : lang === 'kn'
      ? `${moon.nakshatra.kn} (ಪಾದ ${moon.pada})`
      : `${moon.nakshatra.name} · Pada ${moon.pada}`;
  els.sumNakshatraMeta.textContent = `Lord: ${moon.nakshatra.lord} · Syllable: ${moon.nakshatra.padas[moon.pada - 1]}`;

  if (k.dasha.currentMaha) {
    const m = k.dasha.currentMaha;
    const a = k.dasha.currentAntar;
    const mName = lang === 'hi' ? GRAHAS[m.lord].hi : lang === 'kn' ? GRAHAS[m.lord].kn : m.lord;
    const aName = a ? (lang === 'hi' ? GRAHAS[a.lord].hi : lang === 'kn' ? GRAHAS[a.lord].kn : a.lord) : '';
    els.sumDasha.textContent = a ? `${mName} / ${aName}` : `${mName} Mahadasha`;
    els.sumDashaMeta.textContent = a
      ? `Antardasha until ${a.endLabel}`
      : `Until ${m.endLabel}`;
  } else {
    const bName = lang === 'hi' ? GRAHAS[k.dasha.birthLord].hi : lang === 'kn' ? GRAHAS[k.dasha.birthLord].kn : k.dasha.birthLord;
    els.sumDasha.textContent = `${bName} Dasha`;
    els.sumDashaMeta.textContent = `Birth balance: ${k.dasha.balanceFormatted}`;
  }

  // Print header
  els.printBanner.innerHTML = `
    <h1 style="font-size:1.6rem;margin-bottom:4px;">Janam Kundli — ${escapeHtml(k.meta.name)}</h1>
    <p style="margin:0;font-size:0.88rem;color:#4E4036;">
      DOB: ${String(k.meta.day).padStart(2, '0')}/${String(k.meta.month).padStart(2, '0')}/${k.meta.year}
      &nbsp;·&nbsp; TOB: ${String(k.meta.hour).padStart(2, '0')}:${String(k.meta.minute).padStart(2, '0')}:${String(k.meta.second).padStart(2, '0')} (${formatUtcOffset(k.meta.tzOffset)})
      &nbsp;·&nbsp; Place: ${escapeHtml(k.meta.place)} (${k.meta.lat.toFixed(2)}°, ${k.meta.lon.toFixed(2)}°)
      &nbsp;·&nbsp; Ayanamsha: ${k.meta.ayanamshaSystem.toUpperCase()} (${k.meta.ayanamshaFormatted})
    </p>
  `;
}

function renderCharts() {
  const k = state.kundli;
  if (!k) return;

  const chart = k.charts[state.varga] || k.charts.d1;
  const chartTitle =
    state.lang === 'hi'
      ? chart.titleHi
      : state.lang === 'kn'
      ? chart.titleKn
      : chart.titleEn;

  els.northTitle.textContent =
    state.lang === 'hi'
      ? `उत्तर भारतीय · ${chartTitle}`
      : state.lang === 'kn'
      ? `ಉತ್ತರ ಭಾರತೀಯ · ${chartTitle}`
      : `North Indian · ${chartTitle}`;
  els.southTitle.textContent =
    state.lang === 'hi'
      ? `दक्षिण भारतीय · ${chartTitle}`
      : state.lang === 'kn'
      ? `ದಕ್ಷಿಣ ಭಾರತೀಯ · ${chartTitle}`
      : `South Indian · ${chartTitle}`;

  // Layout mode classes
  const isSingle = state.chartStyle !== 'both';
  els.chartsGrid.classList.toggle('mode-single', isSingle);
  els.colNorth.classList.toggle('is-hidden', state.chartStyle === 'south');
  els.colSouth.classList.toggle('is-hidden', state.chartStyle === 'north');

  const renderOpts = {
    lang: state.lang,
    showDegrees: state.showDegrees,
    selectedHouse: state.selectedHouse,
    activeHouse: state.hoveredHouse,
  };

  state.lastNorthSvg = renderNorthIndianSVG(k, state.varga, renderOpts);
  state.lastSouthSvg = renderSouthIndianSVG(k, state.varga, renderOpts);

  els.northContainer.innerHTML = state.lastNorthSvg;
  els.southContainer.innerHTML = state.lastSouthSvg;

  // Bind interactive hover & click synchronization across both SVG charts
  attachChartInteractions(els.northContainer);
  attachChartInteractions(els.southContainer);

  const ayNames = {
    lahiri: 'Lahiri (Chitrapaksha)',
    raman: 'B.V. Raman',
    kp: 'KP',
    true_citra: 'True Citra',
  };
  els.ayanamshaFootnote.textContent = `${ayNames[k.meta.ayanamshaSystem] || 'Lahiri'}: ${k.meta.ayanamshaFormatted}`;

  renderHouseInspector();
}

function attachChartInteractions(container) {
  const regions = container.querySelectorAll('.chart-region');
  regions.forEach((region) => {
    const houseNum = Number(region.dataset.house);

    region.addEventListener('mouseenter', () => {
      if (state.hoveredHouse !== houseNum) {
        state.hoveredHouse = houseNum;
        syncChartHighlights();
        renderHouseInspector();
      }
    });

    region.addEventListener('mouseleave', () => {
      if (state.hoveredHouse === houseNum) {
        state.hoveredHouse = null;
        syncChartHighlights();
        renderHouseInspector();
      }
    });

    region.addEventListener('click', () => {
      state.selectedHouse = houseNum;
      syncChartHighlights();
      renderHouseInspector();
    });

    region.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        state.selectedHouse = houseNum;
        syncChartHighlights();
        renderHouseInspector();
      }
    });
  });
}

function syncChartHighlights() {
  const allRegions = document.querySelectorAll('.kundli-svg .chart-region');
  allRegions.forEach((el) => {
    const h = Number(el.dataset.house);
    const isLagna = h === 1;
    let fill = isLagna ? '#28231A' : '#121C30';
    if (state.hoveredHouse === h) fill = '#1D2C47';
    if (state.selectedHouse === h) fill = '#2D271C';
    el.setAttribute('fill', fill);
  });
}

function renderHouseInspector() {
  const k = state.kundli;
  if (!k) return;

  const chart = k.charts[state.varga] || k.charts.d1;
  const houseNum = state.hoveredHouse || state.selectedHouse || 1;
  const houseMeta = HOUSE_INFO[houseNum - 1];
  const rashiNum = ((chart.lagnaRashiNum - 1 + (houseNum - 1)) % 12) + 1;
  const rashi = RASHIS[rashiNum - 1];
  const planetsHere = chart.placements.filter((p) => p.chartHouse === houseNum);

  const bhavaName =
    state.lang === 'hi' ? houseMeta.hi : state.lang === 'kn' ? houseMeta.kn : houseMeta.sa;
  const signDisplay =
    state.lang === 'hi'
      ? `${rashi.hi} (${rashi.sa}, #${rashi.num})`
      : state.lang === 'kn'
      ? `${rashi.kn} (${rashi.sa}, #${rashi.num})`
      : `${rashi.sa} (${rashi.en}, #${rashi.num})`;

  const planetCards =
    planetsHere.length > 0
      ? planetsHere
          .map((p) => {
            const flags = [];
            if (p.isRetrograde && p.id !== 'Rahu' && p.id !== 'Ketu') flags.push('Retrograde');
            if (p.isCombust) flags.push('Combust');
            if (p.dignity && ['exalted', 'moolatrikona', 'own', 'debilitated'].includes(p.dignity.code)) {
              flags.push(p.dignity.short);
            }
            const nameLabel =
              state.lang === 'hi'
                ? `${p.hi} (${p.en})`
                : state.lang === 'kn'
                ? `${p.kn} (${p.en})`
                : `${p.en} (${p.sa})`;
            const nakDisplay =
              state.lang === 'hi' ? p.nakshatra.hi : state.lang === 'kn' ? p.nakshatra.kn : p.nakshatra.name;
            return `
              <div class="inspector-planet-pill">
                <div class="inspector-planet-top">
                  <span style="color:${p.color}">${escapeHtml(nameLabel)}</span>
                  <span class="inspector-planet-deg">${escapeHtml(p.degShort)}</span>
                </div>
                <div class="inspector-planet-sub">
                  ${escapeHtml(nakDisplay)} P${p.pada}${flags.length ? ` · ${escapeHtml(flags.join(', '))}` : ''}
                </div>
              </div>
            `;
          })
          .join('')
      : `<div class="inspector-empty">No Grahas occupy House ${houseNum} in ${escapeHtml(chart.titleEn)}. Its results are guided by its lord <strong>${escapeHtml(rashi.lord)}</strong> and planetary aspects.</div>`;

  els.inspector.innerHTML = `
    <div>
      <div class="inspector-head">
        <span class="inspector-house-badge">House ${houseNum}</span>
        <span class="inspector-title">${escapeHtml(bhavaName)} — ${escapeHtml(houseMeta.title)}</span>
      </div>
      <div class="inspector-sign">
        Sign: <strong>${escapeHtml(signDisplay)}</strong> · Lord: <strong>${escapeHtml(rashi.lord)}</strong> · Element: ${escapeHtml(rashi.element)}
      </div>
      <p class="inspector-themes">${escapeHtml(houseMeta.themes)}</p>
    </div>
    <div class="inspector-planets">
      ${planetCards}
    </div>
  `;
}

function renderPlanetsTable() {
  const k = state.kundli;
  if (!k) return;

  const rows = [k.ascendant, ...k.planets];
  els.planetsTbody.innerHTML = rows
    .map((p) => {
      const isAsc = p.id === 'Ascendant';
      const flags = [];
      if (p.isRetrograde) {
        flags.push(`<span class="flag-tag" title="Retrograde (Vakri)">R</span>`);
      }
      if (p.isCombust) {
        flags.push(`<span class="flag-tag flag-tag--combust" title="Combust (Asta)">C</span>`);
      }

      const nameText =
        state.lang === 'hi'
          ? `${p.hi} (${p.en})`
          : state.lang === 'kn'
          ? `${p.kn} (${p.en})`
          : `${p.en} (${p.sa})`;
      const rashiText =
        state.lang === 'hi'
          ? `${p.rashi.hi} (${p.rashi.sa})`
          : state.lang === 'kn'
          ? `${p.rashi.kn} (${p.rashi.sa})`
          : `${p.rashi.sa} (${p.rashi.en})`;
      const navText =
        state.lang === 'hi'
          ? p.navamshaRashi.hi
          : state.lang === 'kn'
          ? p.navamshaRashi.kn
          : `${p.navamshaRashi.sa} (${p.navamshaRashi.en})`;
      const nakText =
        state.lang === 'hi'
          ? p.nakshatra.hi
          : state.lang === 'kn'
          ? p.nakshatra.kn
          : p.nakshatra.name;

      const dignityHtml = isAsc
        ? `<span class="dignity-badge dignity--neutral">${state.lang === 'kn' ? 'ಲಗ್ನ' : state.lang === 'hi' ? 'लग्न' : 'Lagna'}</span>`
        : `<span class="dignity-badge dignity--${p.dignity.code}">${escapeHtml(p.dignity.short)}</span>`;

      return `
        <tr>
          <td>
            <span class="graha-cell">
              <span class="graha-dot" style="background:${p.color}"></span>
              <span>${escapeHtml(nameText)}</span>
              ${flags.join('')}
            </span>
          </td>
          <td>${escapeHtml(rashiText)}</td>
          <td class="mono">${escapeHtml(p.degFormatted)}</td>
          <td>${escapeHtml(nakText)} <span class="mono" style="color:var(--ink-muted)">P${p.pada}</span></td>
          <td>${escapeHtml(p.nakshatra.lord)}</td>
          <td class="mono">H${p.house}</td>
          <td>${escapeHtml(navText)}</td>
          <td>${dignityHtml}</td>
        </tr>
      `;
    })
    .join('');
}

function renderDashaTab() {
  const k = state.kundli;
  if (!k) return;
  const d = k.dasha;

  const currentBanner = d.currentMaha
    ? `Active Now: <strong>${escapeHtml(d.currentMaha.lord)} Mahadasha</strong>${d.currentAntar ? ` / <strong>${escapeHtml(d.currentAntar.lord)} Antardasha</strong> (until ${escapeHtml(d.currentAntar.endLabel)})` : ''}`
    : `120-Year Vimshottari Cycle starting from birth`;

  const itemsHtml = d.mahadashas
    .map((m, idx) => {
      const graha = GRAHAS[m.lord];
      const openByDefault = m.isCurrent || (!d.currentMaha && idx === 0);
      const antarHtml = m.antardashas
        .map(
          (a) => `
          <div class="antardasha-row ${a.isCurrent ? 'is-current' : ''}">
            <div class="antardasha-lord">
              ${escapeHtml(m.lord)} – ${escapeHtml(a.lord)}
              ${a.isCurrent ? '<span class="current-tag" style="margin-left:6px">Now</span>' : ''}
            </div>
            <div class="antardasha-dates">${escapeHtml(a.startLabel)} → ${escapeHtml(a.endLabel)}</div>
          </div>
        `
        )
        .join('');

      return `
        <div class="dasha-item ${m.isCurrent ? 'is-current' : ''} ${openByDefault ? 'is-open' : ''}">
          <button type="button" class="dasha-trigger" aria-expanded="${openByDefault}">
            <span class="dasha-lord-name">
              <span class="graha-dot" style="background:${graha.color}"></span>
              ${escapeHtml(m.lord)} Mahadasha
              ${m.isCurrent ? '<span class="current-tag">Active</span>' : ''}
            </span>
            <span class="mono dasha-years-col" style="color:var(--ink-muted)">${m.totalYears} yrs</span>
            <span class="mono">${escapeHtml(m.startLabel)} — ${escapeHtml(m.endLabel)}</span>
            <span class="dasha-chevron" aria-hidden="true">▾</span>
          </button>
          <div class="antardasha-body">
            <div class="antardasha-grid">${antarHtml}</div>
          </div>
        </div>
      `;
    })
    .join('');

  els.dashaContainer.innerHTML = `
    <div class="dasha-intro">
      <span>Birth Dasha Balance: <strong>${escapeHtml(d.birthLord)} — ${escapeHtml(d.balanceFormatted)}</strong></span>
      <span>${currentBanner}</span>
    </div>
    <div class="dasha-list">${itemsHtml}</div>
  `;

  els.dashaContainer.querySelectorAll('.dasha-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.dasha-item');
      const isOpen = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  });
}

function renderPanchangTab() {
  const k = state.kundli;
  if (!k) return;
  const p = k.panchang;
  const a = k.avakahada;
  const moon = k.planets.find((pl) => pl.id === 'Moon');
  const lang = state.lang;

  const varaStr =
    lang === 'hi'
      ? `${p.vara.hi} (${p.vara.en}) · Lord: ${p.vara.lord}`
      : lang === 'kn'
      ? `${p.vara.kn} (${p.vara.en}) · Lord: ${p.vara.lord}`
      : `${p.vara.sa} (${p.vara.en}) · Lord: ${p.vara.lord}`;

  const nakStr =
    lang === 'hi'
      ? `${moon.nakshatra.hi} (पाद ${moon.pada}) · Lord: ${p.nakshatraLord}`
      : lang === 'kn'
      ? `${moon.nakshatra.kn} (ಪಾದ ${moon.pada}) · Lord: ${p.nakshatraLord}`
      : `${p.nakshatra} · Lord: ${p.nakshatraLord}`;

  const rashiStr =
    lang === 'hi'
      ? `${moon.rashi.hi} (${moon.rashi.sa}) · ${a.rashiLord}`
      : lang === 'kn'
      ? `${moon.rashi.kn} (${moon.rashi.sa}) · ${a.rashiLord}`
      : `${a.rashi} · ${a.rashiLord}`;

  const row = (label, value) => `
    <div class="kv-row">
      <dt>${escapeHtml(label)}</dt>
      <dd>${escapeHtml(value)}</dd>
    </div>
  `;

  els.panchangContainer.innerHTML = `
    <div class="kv-section">
      <h3>Janma Panchang (Birth Almanac)</h3>
      <dl class="kv-list">
        ${row('Vara (Weekday)', varaStr)}
        ${row('Tithi', `${p.tithi} (${p.tithiProgress}% elapsed)`)}
        ${row('Nakshatra', nakStr)}
        ${row('Nitya Yoga', p.yoga)}
        ${row('Karana', p.karana)}
        ${row('Ayanamsha', `${k.meta.ayanamshaSystem.toUpperCase()} — ${k.meta.ayanamshaFormatted}`)}
        ${row('Julian Day (UT)', k.meta.jdUT.toFixed(5))}
      </dl>
    </div>
    <div class="kv-section">
      <h3>Avakahada Chakra (Natal Attributes)</h3>
      <dl class="kv-list">
        ${row('Janma Rashi & Lord', rashiStr)}
        ${row('Nakshatra & Pada', lang === 'kn' ? `${moon.nakshatra.kn} — ಪಾದ ${moon.pada}` : lang === 'hi' ? `${moon.nakshatra.hi} — पाद ${moon.pada}` : a.nakshatra)}
        ${row('Namakshar (Vedic Syllable)', a.namakshar)}
        ${row('Varna', a.varna)}
        ${row('Vashya', a.vashya)}
        ${row('Yoni', a.yoni)}
        ${row('Gana', a.gana)}
        ${row('Nadi', a.nadi)}
        ${row('Tatva (Element)', a.tatva)}
        ${row('Paya (Foot)', a.paya)}
      </dl>
    </div>
  `;
}

function renderAnalysisTab() {
  const k = state.kundli;
  const a = state.analysis;
  if (!k || !a) return;

  const ak = a.charaKarakas[0];
  const amk = a.charaKarakas[1];
  const ykLabel = a.lagnaRoles.yogakarakas.length
    ? a.lagnaRoles.yogakarakas.join(', ')
    : a.lagnaRoles.benefics.slice(0, 2).join(', ');
  const ykSub = a.lagnaRoles.yogakarakas.length
    ? 'Primary Yogakaraka (BPHS Ch. 34)'
    : 'Prime Functional Benefics (BPHS Ch. 34)';

  const pillarsHtml = a.lifePillars
    .map(
      (p) => `
      <article class="pillar-card">
        <div class="pillar-head">
          <h3>${escapeHtml(p.title)}</h3>
          <span class="source-tag">${escapeHtml(p.source)}</span>
        </div>
        <p class="pillar-text">${escapeHtml(p.text)}</p>
      </article>
    `
    )
    .join('');

  const strengthRows = a.planetaryProfiles
    .map((prof) => {
      const p = prof.planet;
      const fillClass =
        prof.score >= 70
          ? 'strength-fill--high'
          : prof.score <= 42
          ? 'strength-fill--low'
          : '';
      const roleClass =
        prof.functionalRole === 'Yogakaraka'
          ? 'dignity--moolatrikona'
          : prof.functionalRole === 'Functional Benefic'
          ? 'dignity--exalted'
          : prof.functionalRole === 'Functional Malefic'
          ? 'dignity--debilitated'
          : 'dignity--friend';
      const owned = prof.ownedHouses.length ? `H${prof.ownedHouses.join(', H')}` : 'Node';
      return `
        <tr>
          <td>
            <span class="graha-cell">
              <span class="graha-dot" style="background:${p.color}"></span>
              <span>${escapeHtml(p.en)}</span>
              ${prof.isVargottama ? '<span class="flag-tag" title="Same sign in D-1 and D-9">Varg</span>' : ''}
            </span>
          </td>
          <td class="mono">${escapeHtml(owned)}</td>
          <td><span class="dignity-badge ${roleClass}">${escapeHtml(prof.functionalRole)}</span></td>
          <td>${escapeHtml(prof.baladi.name)}</td>
          <td>${escapeHtml(prof.jagradadi.name)}</td>
          <td class="mono">${prof.digBalaPct}%</td>
          <td>
            <div class="strength-bar-wrap">
              <div class="strength-track">
                <div class="strength-fill ${fillClass}" style="width:${prof.score}%"></div>
              </div>
              <span class="mono">${prof.score}</span>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  const savCells = a.ashtakavarga.savByHouse
    .map((h) => {
      const cls =
        h.bindus >= 31
          ? 'sav-cell--strong'
          : h.bindus <= 24
          ? 'sav-cell--sensitive'
          : '';
      return `
        <div class="sav-cell ${cls}" title="House ${h.house} (${HOUSE_INFO[h.house - 1].title}) — ${h.rating}">
          <div class="sav-house">H${h.house} · ${escapeHtml(HOUSE_INFO[h.house - 1].title.split(' ')[0])}</div>
          <div class="sav-bindus">${h.bindus}</div>
          <div class="sav-sign">${escapeHtml(h.rashi.sa)}</div>
        </div>
      `;
    })
    .join('');

  els.analysisContainer.innerHTML = `
    <div class="treatise-banner">
      <span>Synthesized from <strong>Brihat Parashara Hora Shastra (Vol. I)</strong> &amp; <strong>Varahamihira's Brihat Jataka</strong></span>
      <span class="mono">Total Sarvashtakavarga: ${a.ashtakavarga.totalBindus} Bindus</span>
    </div>

    <div class="karaka-strip">
      <div class="karaka-box">
        <div class="karaka-label">Yogakaraka / Benefics</div>
        <div class="karaka-val">${escapeHtml(ykLabel)}</div>
        <div class="karaka-sub">${escapeHtml(ykSub)}</div>
      </div>
      <div class="karaka-box">
        <div class="karaka-label">Atmakaraka (AK)</div>
        <div class="karaka-val">${escapeHtml(ak.planet.en)} (${escapeHtml(ak.planet.rashi.sa)})</div>
        <div class="karaka-sub">${escapeHtml(ak.planet.degShort)} · Soul Significator (Ch. 32)</div>
      </div>
      <div class="karaka-box">
        <div class="karaka-label">Amatyakaraka (AmK)</div>
        <div class="karaka-val">${escapeHtml(amk.planet.en)} (${escapeHtml(amk.planet.rashi.sa)})</div>
        <div class="karaka-sub">House ${amk.planet.house} · Career &amp; Counsel</div>
      </div>
      <div class="karaka-box">
        <div class="karaka-label">Arudha Lagna (AL)</div>
        <div class="karaka-val">${escapeHtml(a.arudhaLagna.rashi.sa)} (H${a.arudhaLagna.house})</div>
        <div class="karaka-sub">Public Perception (BPHS Ch. 29)</div>
      </div>
    </div>

    <div class="pillars-list">${pillarsHtml}</div>

    <h3 class="sub-heading">
      <span>Planetary Functional Nature, Avastha &amp; Strength</span>
      <span class="source-tag">BPHS Ch. 27, 34 &amp; 45</span>
    </h3>
    <div class="table-wrap">
      <table class="jyotish-table">
        <thead>
          <tr>
            <th>Graha</th>
            <th>Rules</th>
            <th>Functional Role</th>
            <th>Baladi Avastha</th>
            <th>Jagradadi</th>
            <th>Dig Bala</th>
            <th>Strength</th>
          </tr>
        </thead>
        <tbody>${strengthRows}</tbody>
      </table>
    </div>

    <h3 class="sub-heading">
      <span>Sarvashtakavarga House Strength (337 Bindus)</span>
      <span class="source-tag">Brihat Jataka Ch. 9 · ≥31 Strong · ≤24 Sensitive</span>
    </h3>
    <div class="sav-grid">${savCells}</div>
  `;
}

const QUICK_QUESTIONS = [
  'Career breakthrough or promotion?',
  'Marriage & relationship timing?',
  'Finances & investments in 2027?',
  'Foreign travel or relocation?',
  'Buying a home or property soon?',
  'Health and peace of mind right now?',
];

const VALID_VIEWS = ['home', 'analysis', 'strength', 'predictions', 'planets', 'dasha', 'panchang', 'yogas'];

function updateSubpageContext() {
  const k = state.kundli;
  if (!k || !els.subpageContext) return;
  const moon = k.planets.find((p) => p.id === 'Moon');
  const lang = state.lang;
  const lagnaStr = lang === 'hi' ? k.ascendant.rashi.hi : lang === 'kn' ? k.ascendant.rashi.kn : k.ascendant.rashi.sa;
  const rashiStr = lang === 'hi' ? moon.rashi.hi : lang === 'kn' ? moon.rashi.kn : moon.rashi.sa;
  const nakStr = lang === 'hi' ? moon.nakshatra.hi : lang === 'kn' ? moon.nakshatra.kn : moon.nakshatra.name;
  els.subpageContext.textContent = `${k.meta.name} · ${lagnaStr} Lagna · ${rashiStr} Rashi · ${nakStr} P${moon.pada}`;
  if (els.chatSubtitle) {
    els.chatSubtitle.textContent = `${k.meta.name} · ${lagnaStr} Lagna · Natal + Live Prashna`;
  }
}

function navigateTo(viewId, updateHash = true) {
  const target = VALID_VIEWS.includes(viewId) ? viewId : 'home';
  state.currentView = target;

  const isHome = target === 'home';
  if (els.viewHome) els.viewHome.classList.toggle('is-active', isHome);
  if (els.subpageShell) els.subpageShell.hidden = isHome;

  document.querySelectorAll('#subpage-shell .page-view').forEach((sec) => {
    sec.classList.toggle('is-active', sec.dataset.view === target);
  });

  document.querySelectorAll('.subpage-pill').forEach((pill) => {
    const active = pill.dataset.nav === target;
    pill.classList.toggle('is-active', active);
    pill.setAttribute('aria-current', active ? 'page' : 'false');
  });

  if (updateHash) {
    const nextHash = `#${target}`;
    if (window.location.hash !== nextHash) {
      history.pushState(null, '', nextHash);
    }
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
}

function renderChatMessageBubble(item) {
  const windowsHtml = item.timingWindows.length
    ? `
      <div class="chat-windows-list">
        ${item.timingWindows
          .slice(0, 2)
          .map(
            (w, idx) => `
          <div class="chat-window-pill ${idx === 0 ? 'is-top' : ''}">
            <strong>${idx === 0 ? '★ ' : ''}${escapeHtml(w.mahaLord)} – ${escapeHtml(w.antarLord)}</strong>
            <span class="mono" style="margin-left:6px;font-size:0.71rem">${escapeHtml(w.startLabel)} → ${escapeHtml(w.endLabel)}</span>
            <div style="color:var(--ink-muted);margin-top:2px">${escapeHtml(w.transitTag)}</div>
          </div>
        `
          )
          .join('')}
      </div>
    `
    : '';

  const evidenceHtml = item.evidence
    .map(
      (ev) => `
      <li>
        <span class="oracle-evidence-label">${escapeHtml(ev.label)}</span>
        <span class="oracle-evidence-val">${escapeHtml(ev.value)}</span>
      </li>
    `
    )
    .join('');

  return `
    <div class="chat-msg chat-msg--user">
      <div class="chat-bubble">${escapeHtml(item.question)}</div>
    </div>
    <div class="chat-msg chat-msg--bot">
      <div class="chat-bubble">
        <div class="chat-bubble-meta">
          <span class="source-tag">${escapeHtml(item.domain.label)}</span>
          <span class="status-pill status--${item.verdict.code}">${escapeHtml(item.verdict.label)} · ${item.combinedScore}/100</span>
        </div>
        <p style="margin:0 0 8px">${escapeHtml(item.answer)}</p>
        ${windowsHtml}
        <div class="chat-guidance-box">
          <strong>Guidance:</strong> ${escapeHtml(item.guidance)}
        </div>
        <details class="oracle-evidence-toggle">
          <summary>Chart &amp; Live Prashna Basis (${escapeHtml(item.askedAtLabel)})</summary>
          <ul class="oracle-evidence-list">${evidenceHtml}</ul>
        </details>
      </div>
    </div>
  `;
}

function renderChatWindow() {
  const k = state.kundli;
  if (!k || !els.chatMessages) return;

  const moon = k.planets.find((p) => p.id === 'Moon');
  const activeDasha = k.dasha.currentMaha
    ? `${k.dasha.currentMaha.lord}${k.dasha.currentAntar ? `–${k.dasha.currentAntar.lord}` : ''}`
    : `${k.dasha.birthLord}`;

  const welcomeHtml = `
    <div class="chat-msg chat-msg--bot">
      <div class="chat-bubble">
        <strong>Namaste, ${escapeHtml(k.meta.name)}.</strong><br/>
        I have your <strong>${escapeHtml(k.ascendant.rashi.sa)} Lagna</strong> &amp; <strong>${escapeHtml(moon.rashi.sa)} Rashi</strong> chart ready (running <strong>${escapeHtml(activeDasha)}</strong> Dasha). Ask any question about career, marriage, wealth, travel, property, health, or a specific year (like 2027) — I will evaluate your natal houses, 337-Bindu Ashtakavarga, upcoming Antardashas, and a live Prashna chart cast at this moment.
      </div>
    </div>
  `;

  const historyHtml = state.qaHistory.map(renderChatMessageBubble).join('');
  els.chatMessages.innerHTML = welcomeHtml + historyHtml;

  if (els.chatQuickBar) {
    els.chatQuickBar.innerHTML = QUICK_QUESTIONS.map(
      (q) => `<button type="button" class="chat-quick-chip" data-chat-q="${escapeHtml(q)}">${escapeHtml(q)}</button>`
    ).join('');
    els.chatQuickBar.querySelectorAll('[data-chat-q]').forEach((btn) => {
      btn.addEventListener('click', () => sendChatMessage(btn.dataset.chatQ));
    });
  }

  // Scroll to bottom so latest reply is immediately visible
  requestAnimationFrame(() => {
    els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
  });
}

function openChat() {
  state.chatOpen = true;
  if (els.chatWindow) els.chatWindow.hidden = false;
  if (els.chatFab) {
    els.chatFab.classList.add('is-hidden');
    els.chatFab.setAttribute('aria-expanded', 'true');
  }
  renderChatWindow();
  setTimeout(() => els.chatInput?.focus(), 60);
}

function closeChat() {
  state.chatOpen = false;
  if (els.chatWindow) els.chatWindow.hidden = true;
  if (els.chatFab) {
    els.chatFab.classList.remove('is-hidden');
    els.chatFab.setAttribute('aria-expanded', 'false');
  }
}

function sendChatMessage(qText) {
  const clean = (qText || '').trim();
  if (!clean || !state.kundli || !state.analysis) return;
  const result = answerAstroQuestion(clean, state.kundli, state.analysis, new Date());
  state.qaHistory.push(result);
  if (state.qaHistory.length > 15) state.qaHistory.shift();
  if (els.chatInput) els.chatInput.value = '';
  renderChatWindow();
}

function renderPredictionsTab() {
  const k = state.kundli;
  const a = state.analysis;
  if (!k || !a) return;

  const f = a.futureForecast;
  const toneClass = (tone) =>
    tone === 'Favorable'
      ? 'auspicious'
      : tone === 'Challenging'
      ? 'present'
      : 'mitigated';

  const currentHero = f.currentPhaseSummary
    ? `
      <div class="forecast-hero">
        <div class="forecast-hero-top">
          <h3>Current Phase: ${escapeHtml(f.currentPhaseSummary.title)}</h3>
          <span class="mono">${escapeHtml(f.currentPhaseSummary.period)}</span>
        </div>
        <p class="pillar-text">${escapeHtml(f.currentPhaseSummary.narrative)}</p>
        <div class="forecast-meta-pills">
          <span class="meta-chip">${escapeHtml(f.currentPhaseSummary.mahaRole)}</span>
          ${f.currentPhaseSummary.antarRole ? `<span class="meta-chip">${escapeHtml(f.currentPhaseSummary.antarRole)}</span>` : ''}
        </div>
      </div>
    `
    : `
      <div class="treatise-banner">
        <span>Active Vimshottari period lies outside the 120-year birth window; live sidereal Gochara transits are shown below.</span>
      </div>
    `;

  const transitCards = ['Jupiter', 'Saturn', 'Rahu', 'Ketu']
    .map((id) => {
      const t = f.currentTransits[id];
      return `
        <article class="transit-card">
          <div class="transit-head">
            <span class="transit-title">${escapeHtml(id)} in ${escapeHtml(t.rashi.sa)} (${t.fromMoon}th from Moon)</span>
            <span class="status-pill status--${toneClass(t.tone)}">${escapeHtml(t.tone)}</span>
          </div>
          <p class="transit-note">${escapeHtml(t.note)}</p>
          <div class="mono" style="margin-top:6px;font-size:0.73rem;color:var(--ink-muted)">
            Sign SAV: ${t.savBindus} Bindus${t.bavBindus !== null ? ` · ${id} BAV: ${t.bavBindus}/8` : ''}
          </div>
        </article>
      `;
    })
    .join('');

  const timelineHtml = f.yearlyTimeline
    .map(
      (yr) => `
      <article class="timeline-card">
        <div class="timeline-year-col">
          <div class="timeline-year">${yr.year}</div>
          <div class="timeline-score">Index: ${yr.score}/100</div>
        </div>
        <div>
          <div class="timeline-head">
            <span class="timeline-dasha">${escapeHtml(yr.dashaPeriods.join(' · '))}</span>
            <span class="status-pill status--${yr.outlook.code}">${escapeHtml(yr.outlook.label)}</span>
          </div>
          <ul class="timeline-bullets">
            ${yr.focusAreas.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
          </ul>
        </div>
      </article>
    `
    )
    .join('');

  els.predictionsContainer.innerHTML = `
    <div class="treatise-banner">
      <span><strong>Timing Engine:</strong> Vimshottari Dasha (BPHS) × Sidereal Gochara Transits × 337-Bindu Ashtakavarga (Brihat Jataka)</span>
      <span class="mono">Computed as of ${escapeHtml(f.asOf)}</span>
    </div>

    ${currentHero}

    <h3 class="sub-heading">
      <span>Live Sidereal Transits (Gochara from Natal Moon)</span>
      <span class="source-tag">Real-Time Ephemeris</span>
    </h3>
    <div class="transit-grid">${transitCards}</div>

    <h3 class="sub-heading">
      <span>5-Year Future Forecast Roadmap (${f.yearlyTimeline[0].year}–${f.yearlyTimeline[f.yearlyTimeline.length - 1].year})</span>
      <span class="source-tag">Dasha × Guru &amp; Shani Transits</span>
    </h3>
    <div class="timeline-list">${timelineHtml}</div>
  `;
}

function renderYogasTab() {
  const k = state.kundli;
  const a = state.analysis;
  if (!k) return;

  const extraYogas = (a?.specialYogas || []).map((sy) => ({
    name: sy.name,
    status: 'auspicious',
    statusLabel: sy.source,
    summary: sy.detail,
    detail: 'Evaluated via whole-sign lordships, Graha Drishti aspects, and Navamsha D-9 placement.',
  }));

  const combined = [...extraYogas, ...k.yogas];

  els.yogasContainer.innerHTML = combined
    .map(
      (y) => `
      <article class="yoga-card">
        <div class="yoga-card-head">
          <h4>${escapeHtml(y.name)}</h4>
          <span class="status-pill status--${y.status}">${escapeHtml(y.statusLabel)}</span>
        </div>
        <p class="yoga-summary">${escapeHtml(y.summary)}</p>
        <p class="yoga-detail">${escapeHtml(y.detail)}</p>
      </article>
    `
    )
    .join('');
}

const ZODIAC_GLYPHS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];

function renderStrengthPage() {
  const k = state.kundli;
  const a = state.analysis;
  if (!k || !a || !els.strengthContainer) return;

  const sb = a.shadbala;
  const av = a.ashtakavarga;
  const lang = state.lang;

  const gName = (id) => {
    const g = GRAHAS[id];
    if (!g) return id;
    return lang === 'hi' ? g.hi : lang === 'kn' ? g.kn : g.en;
  };
  const rShort = (r) => (lang === 'hi' ? r.hi : lang === 'kn' ? r.kn : r.shortSa);

  // Build crisp SVG Vertical Bar Chart for Shadbala (Rupas)
  const maxRupas = Math.max(9.5, ...sb.planets.map((p) => p.totalRupas)) * 1.12;
  const chartW = 760;
  const chartH = 260;
  const padL = 52;
  const padR = 24;
  const padT = 26;
  const padB = 46;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const slotW = plotW / sb.planets.length;
  const barW = Math.min(52, slotW * 0.56);

  const yTicks = [0, 2, 4, 6, 8, 10].filter((v) => v <= Math.ceil(maxRupas));
  const yGridSvg = yTicks
    .map((val) => {
      const y = padT + plotH - (val / maxRupas) * plotH;
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${chartW - padR}" y2="${y.toFixed(1)}" stroke="rgba(227,190,114,0.14)" stroke-dasharray="${val === 0 ? '' : '3 4'}"/>
        <text x="${padL - 10}" y="${y.toFixed(1)}" text-anchor="end" dominant-baseline="central" font-size="11" fill="#9FB0CA" font-family="'JetBrains Mono', monospace">${val}R</text>
      `;
    })
    .join('');

  const barsSvg = sb.planets
    .map((row, idx) => {
      const cx = padL + slotW * idx + slotW / 2;
      const barH = Math.max(8, (row.totalRupas / maxRupas) * plotH);
      const x = cx - barW / 2;
      const y = padT + plotH - barH;
      const reqY = padT + plotH - (row.requiredRupas / maxRupas) * plotH;

      let barFill = '#E6C36E'; // Gold balanced
      if (row.rank === 1) barFill = '#F4C95D'; // Luminous Sovereign Gold
      else if (row.pctOfRequired >= 115) barFill = '#4CD98B'; // Vibrant Emerald
      else if (row.pctOfRequired >= 95) barFill = '#E2B857'; // Warm Gold
      else barFill = '#E8734A'; // Warm Terracotta

      return `
        <g class="shadbala-bar-group">
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="5" fill="${barFill}" opacity="0.92"/>
          <!-- BPHS Minimum Required Rupa marker -->
          <line x1="${(x - 5).toFixed(1)}" y1="${reqY.toFixed(1)}" x2="${(x + barW + 5).toFixed(1)}" y2="${reqY.toFixed(1)}" stroke="#F5EFE2" stroke-width="1.6" stroke-dasharray="3 2" opacity="0.8"/>
          <text x="${cx.toFixed(1)}" y="${(y - 8).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#F5EFE2" font-family="'JetBrains Mono', monospace">${row.totalRupas.toFixed(1)}R</text>
          <text x="${cx.toFixed(1)}" y="${(padT + plotH + 18).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="600" fill="#E6C36E">${escapeHtml(gName(row.id))}</text>
          <text x="${cx.toFixed(1)}" y="${(padT + plotH + 34).toFixed(1)}" text-anchor="middle" font-size="10" fill="#9FB0CA" font-family="'JetBrains Mono', monospace">${row.pctOfRequired}% (#${row.rank})</text>
        </g>
      `;
    })
    .join('');

  const barChartHtml = `
    <div class="shadbala-chart-card">
      <div class="shadbala-chart-head">
        <div>
          <h3>Shadbala Planetary Strength (Rupas)</h3>
          <span class="shadbala-chart-sub">Six-fold Parashari strength vs dashed BPHS minimum requirement markers</span>
        </div>
        <div class="shadbala-legend">
          <span><i style="background:#F4C95D"></i> Rank #1</span>
          <span><i style="background:#4CD98B"></i> Strong (≥115%)</span>
          <span><i style="background:#E2B857"></i> Adequate</span>
          <span><i style="background:#E8734A"></i> Sensitive (&lt;95%)</span>
        </div>
      </div>
      <div class="shadbala-svg-wrap">
        <svg viewBox="0 0 ${chartW} ${chartH}" class="shadbala-svg" role="img" aria-label="Shadbala planetary strength vertical bar chart">
          ${yGridSvg}
          ${barsSvg}
        </svg>
      </div>
    </div>
  `;

  // Full 7x12 Bhinnashtakavarga Matrix + Heat-Mapped Sarvashtakavarga Total Row
  const rashiHeaders = RASHIS.map(
    (r, idx) => `
      <th title="${escapeHtml(r.sa)} (${escapeHtml(r.en)})">
        <div class="bav-glyph">${ZODIAC_GLYPHS[idx]}</div>
        <div class="bav-rashi">${escapeHtml(rShort(r))}</div>
      </th>
    `
  ).join('');

  const bavRows = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
    .map((id) => {
      const scores = av.bav[id];
      const total = scores.reduce((s, n) => s + n, 0);
      const cells = scores
        .map((n) => {
          const cls = n >= 6 ? 'bav-cell--high' : n <= 2 ? 'bav-cell--low' : '';
          return `<td class="mono ${cls}">${n}</td>`;
        })
        .join('');
      return `
        <tr>
          <td class="bav-planet-col">
            <span class="graha-cell">
              <span class="graha-dot" style="background:${GRAHAS[id].color}"></span>
              <span>${escapeHtml(gName(id))}</span>
            </span>
          </td>
          ${cells}
          <td class="mono bav-row-total">${total}</td>
        </tr>
      `;
    })
    .join('');

  const savHeatCells = av.savByRashi
    .map((bindus, idx) => {
      let heatCls = 'sav-heat--mid';
      if (bindus >= 33) heatCls = 'sav-heat--peak';
      else if (bindus >= 30) heatCls = 'sav-heat--strong';
      else if (bindus >= 26) heatCls = 'sav-heat--mid';
      else if (bindus >= 23) heatCls = 'sav-heat--warm';
      else heatCls = 'sav-heat--low';

      return `<td class="mono sav-heat-cell ${heatCls}" title="${escapeHtml(RASHIS[idx].sa)}: ${bindus} Bindus">${bindus}</td>`;
    })
    .join('');

  const strongestHouse = [...av.savByHouse].sort((x, y) => y.bindus - x.bindus)[0];

  // 6-Fold Shadbala Breakdown Table
  const shadbalaRows = sb.planets
    .map(
      (r) => `
      <tr>
        <td>
          <span class="graha-cell">
            <span class="graha-dot" style="background:${r.planet.color}"></span>
            <span>${escapeHtml(gName(r.id))}</span>
          </span>
        </td>
        <td class="mono">${r.sthana}</td>
        <td class="mono">${r.dig}</td>
        <td class="mono">${r.kala}</td>
        <td class="mono">${r.cheshta}</td>
        <td class="mono">${r.naisargika}</td>
        <td class="mono">${r.drik >= 0 ? `+${r.drik}` : r.drik}</td>
        <td class="mono"><strong>${r.totalVirupas}</strong></td>
        <td class="mono"><strong>${r.totalRupas}</strong> / ${r.requiredRupas}</td>
        <td>
          <span class="status-pill status--${r.meetsRequirement ? 'auspicious' : 'present'}">
            #${r.rank} · ${r.pctOfRequired}%
          </span>
        </td>
      </tr>
    `
    )
    .join('');

  els.strengthContainer.innerHTML = `
    <div class="karaka-strip">
      <div class="karaka-box">
        <div class="karaka-label">Strongest Graha (Rank #1)</div>
        <div class="karaka-val">${escapeHtml(gName(sb.strongest.id))} (${sb.strongest.totalRupas} R)</div>
        <div class="karaka-sub">${sb.strongest.pctOfRequired}% of BPHS minimum (${sb.strongest.totalVirupas} Virupas)</div>
      </div>
      <div class="karaka-box">
        <div class="karaka-label">Most Sensitive Graha (#7)</div>
        <div class="karaka-val">${escapeHtml(gName(sb.weakest.id))} (${sb.weakest.totalRupas} R)</div>
        <div class="karaka-sub">${sb.weakest.pctOfRequired}% of BPHS minimum</div>
      </div>
      <div class="karaka-box">
        <div class="karaka-label">Powerhouse Sign (SAV)</div>
        <div class="karaka-val">${escapeHtml(strongestHouse.rashi.sa)} (H${strongestHouse.house})</div>
        <div class="karaka-sub">${strongestHouse.bindus} Bindus · ${escapeHtml(HOUSE_INFO[strongestHouse.house - 1].title)}</div>
      </div>
      <div class="karaka-box">
        <div class="karaka-label">Sarvashtakavarga Total</div>
        <div class="karaka-val">${av.totalBindus} Bindus</div>
        <div class="karaka-sub">Exact Brihat Jataka Ch. 9 matrix</div>
      </div>
    </div>

    ${barChartHtml}

    <h3 class="sub-heading">
      <span>Bhinnashtakavarga Matrix &amp; Sarvashtakavarga Heat-Map</span>
      <span class="source-tag">Brihat Jataka Ch. 9 · 7 Grahas × 12 Rashis = ${av.totalBindus} Bindus</span>
    </h3>
    <div class="table-wrap">
      <table class="jyotish-table bav-matrix-table">
        <thead>
          <tr>
            <th>Graha</th>
            ${rashiHeaders}
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${bavRows}
        </tbody>
        <tfoot>
          <tr class="sav-heatmap-row">
            <td class="sav-heatmap-label">Overall SAV</td>
            ${savHeatCells}
            <td class="mono sav-heat-total">${av.totalBindus}</td>
          </tr>
        </tfoot>
      </table>
    </div>

    <h3 class="sub-heading">
      <span>Six-Fold Shadbala Components (Virupas &amp; Rupas)</span>
      <span class="source-tag">BPHS Ch. 27 · 60 Virupas = 1 Rupa</span>
    </h3>
    <div class="table-wrap">
      <table class="jyotish-table">
        <thead>
          <tr>
            <th>Graha</th>
            <th>Sthana</th>
            <th>Dig</th>
            <th>Kala</th>
            <th>Cheshta</th>
            <th>Naisargika</th>
            <th>Drik</th>
            <th>Virupas</th>
            <th>Rupas / Req</th>
            <th>Rank</th>
          </tr>
        </thead>
        <tbody>${shadbalaRows}</tbody>
      </table>
    </div>
  `;
}

function renderPrintCover() {
  const k = state.kundli;
  const a = state.analysis;
  if (!k || !a || !els.printCover) return;

  const moon = k.planets.find((p) => p.id === 'Moon');
  const lagnaLord = k.planets.find((p) => p.id === k.ascendant.rashi.lord);
  const ak = a.charaKarakas[0];
  const amk = a.charaKarakas[1];
  const sbStrong = a.shadbala.strongest;
  const strongestHouse = [...a.ashtakavarga.savByHouse].sort((x, y) => y.bindus - x.bindus)[0];
  const bestYear = [...a.futureForecast.yearlyTimeline].sort((x, y) => y.score - x.score)[0];

  const birthDateObj = new Date(Date.UTC(k.meta.year, k.meta.month - 1, k.meta.day));
  const birthDateLong = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(birthDateObj);

  const preparedDate = new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const latLabel = `${Math.abs(k.meta.lat).toFixed(4)}° ${k.meta.lat >= 0 ? 'N' : 'S'}`;
  const lonLabel = `${Math.abs(k.meta.lon).toFixed(4)}° ${k.meta.lon >= 0 ? 'E' : 'W'}`;
  const timeStr = `${String(k.meta.hour).padStart(2, '0')}:${String(k.meta.minute).padStart(2, '0')}:${String(k.meta.second).padStart(2, '0')} (${formatUtcOffset(k.meta.tzOffset)})`;

  const activeDashaLabel = k.dasha.currentMaha
    ? k.dasha.currentAntar
      ? `${k.dasha.currentMaha.lord} / ${k.dasha.currentAntar.lord}`
      : `${k.dasha.currentMaha.lord} Mahadasha`
    : `${k.dasha.birthLord} Dasha`;
  const activeDashaMeta = k.dasha.currentAntar
    ? `Until ${k.dasha.currentAntar.endLabel}`
    : k.dasha.currentMaha
    ? `Until ${k.dasha.currentMaha.endLabel}`
    : `Birth balance ${k.dasha.balanceFormatted}`;

  const ykLabel = a.lagnaRoles.yogakarakas.length
    ? a.lagnaRoles.yogakarakas.join(', ')
    : (a.lagnaRoles.benefics || []).slice(0, 2).join(', ') || k.ascendant.rashi.lord;
  const ykHeading = a.lagnaRoles.yogakarakas.length ? 'Yogakaraka' : 'Key Benefics';

  const auspiciousYogasCount =
    (a.specialYogas?.length || 0) +
    k.yogas.filter((y) => y.status === 'auspicious').length;

  const tocItems = [
    { num: 'I', title: 'Divisional Horoscope Charts (D-1 · D-9 · Chandra · D-10)', desc: 'North & South Indian Lagna (D-1), Navamsha (D-9), Chandra (Moon) & Dasamsha (D-10) charts with cross-varga planetary alignment & Vargottama table' },
    { num: 'II', title: 'Classical Birth Chart Analysis', desc: '5 Life Pillars (Personality, Karmajiva Career, Wealth, Marriage & Dharma), Chara Karakas, Arudha Lagna & Avasthas' },
    { num: 'III', title: 'Planetary Strength (Shadbala & Ashtakavarga)', desc: '6-fold BPHS Ch. 27 Rupa bar chart, Virupa breakdown & 7×12 Bhinnashtakavarga 337-Bindu heat-map matrix' },
    { num: 'IV', title: 'Future Predictions & 5-Year Roadmap', desc: 'Active Mahadasha–Antardasha synthesis, live sidereal Gochara transits from Moon & scored yearly outlook' },
    { num: 'V', title: 'Graha Sthiti (Planetary Coordinates)', desc: 'Complete astronomical & Nirayana sidereal degrees, Nakshatra Padas, Houses, Navamsha D-9 & dignities' },
    { num: 'VI', title: 'Vimshottari Mahadasha & Antardasha', desc: '120-year Parashari planetary period schedule calibrated from exact lunar longitude at birth' },
    { num: 'VII', title: 'Panchang & Avakahada Chakra', desc: 'Birth Tithi, Vara, Nakshatra, Nitya Yoga, Karana, plus Varna, Vashya, Yoni, Gana, Nadi, Tatva & Namakshar' },
    { num: 'VIII', title: 'Classical Yogas & Doshas', desc: 'Parashari Raja & Dhana Yogas, Panch Mahapurusha, Mangal Dosha evaluation, Kaal Sarp & Sade Sati status' },
  ];

  els.printCover.innerHTML = `
    <!-- COVER PAGE 1: PERSONALIZED CEREMONIAL TITLE COVER -->
    <article class="print-cover-page print-cover-page--title">
      <div class="print-cover-frame">
        <!-- Subtle geometric corner ornaments -->
        <span class="cover-corner cover-corner--tl" aria-hidden="true"></span>
        <span class="cover-corner cover-corner--tr" aria-hidden="true"></span>
        <span class="cover-corner cover-corner--bl" aria-hidden="true"></span>
        <span class="cover-corner cover-corner--br" aria-hidden="true"></span>

        <header class="cover-masthead">
          <div class="cover-emblem-seal" aria-hidden="true">
            <svg viewBox="0 0 88 88" class="cover-seal-svg">
              <circle cx="44" cy="44" r="42" fill="#0F182B" stroke="#C89F48" stroke-width="2" />
              <circle cx="44" cy="44" r="36" fill="none" stroke="#E6C36E" stroke-width="0.8" stroke-dasharray="3 3" opacity="0.7" />
            </svg>
            <img src="./assets/logo-emblem.png" alt="AstroKundli Emblem" class="cover-emblem-img" />
          </div>
          <div class="cover-brand-name">ASTROKUNDLI</div>
          <div class="cover-brand-tagline">Clarity Written in the Cosmos</div>
        </header>

        <div class="cover-hero">
          <div class="cover-eyebrow">Personalized Vedic Horoscope &amp; Jyotish Dossier</div>
          <div class="cover-prepared-for">Prepared Exclusively For</div>
          <h1 class="cover-native-name">${escapeHtml(k.meta.name)}</h1>
          <div class="cover-ornament" aria-hidden="true">
            <span></span><em>✦</em><span></span>
          </div>
          <p class="cover-subtitle">
            Comprehensive Janam Kundli, Six-Fold Parashari Shadbala, 337-Bindu Ashtakavarga &amp; Multi-Year Vimshottari Dasha Forecast
          </p>
        </div>

        <div class="cover-pillars-grid">
          <div class="cover-pillar-box">
            <div class="cover-pillar-label">Lagna (Ascendant)</div>
            <div class="cover-pillar-val">${escapeHtml(k.ascendant.rashi.sa)}</div>
            <div class="cover-pillar-sub">${escapeHtml(k.ascendant.rashi.en)} · ${escapeHtml(k.ascendant.degFormatted)}</div>
          </div>
          <div class="cover-pillar-box">
            <div class="cover-pillar-label">Janma Rashi (Moon)</div>
            <div class="cover-pillar-val">${escapeHtml(moon.rashi.sa)}</div>
            <div class="cover-pillar-sub">${escapeHtml(moon.rashi.en)} · Lord ${escapeHtml(moon.rashi.lord)}</div>
          </div>
          <div class="cover-pillar-box">
            <div class="cover-pillar-label">Janma Nakshatra</div>
            <div class="cover-pillar-val">${escapeHtml(moon.nakshatra.name)}</div>
            <div class="cover-pillar-sub">Pada ${moon.pada} · Syllable "${escapeHtml(moon.nakshatra.padas[moon.pada - 1])}"</div>
          </div>
          <div class="cover-pillar-box">
            <div class="cover-pillar-label">Active Dasha</div>
            <div class="cover-pillar-val">${escapeHtml(activeDashaLabel)}</div>
            <div class="cover-pillar-sub">${escapeHtml(activeDashaMeta)}</div>
          </div>
        </div>

        <div class="cover-cert-card">
          <div class="cover-cert-title">Janma Vivarana · Astronomical Birth Certificate</div>
          <dl class="cover-cert-grid">
            <div><dt>Date of Birth</dt><dd>${escapeHtml(birthDateLong)}</dd></div>
            <div><dt>Time of Birth</dt><dd>${escapeHtml(timeStr)}</dd></div>
            <div><dt>Place of Birth</dt><dd>${escapeHtml(k.meta.place)}</dd></div>
            <div><dt>Coordinates</dt><dd class="mono">${escapeHtml(latLabel)}, ${escapeHtml(lonLabel)}</dd></div>
            <div><dt>Ayanamsha &amp; Nodes</dt><dd>${escapeHtml(k.meta.ayanamshaSystem.toUpperCase())} (${escapeHtml(k.meta.ayanamshaFormatted)}) · ${k.meta.nodeType === 'true' ? 'True' : 'Mean'} Nodes</dd></div>
            <div><dt>Atmakaraka &amp; ${escapeHtml(ykHeading)}</dt><dd>AK: ${escapeHtml(ak.planet.en)} (${escapeHtml(ak.planet.rashi.sa)}) · ${escapeHtml(ykLabel)}</dd></div>
          </dl>
        </div>

        <footer class="cover-colophon">
          <div class="cover-authority">Grounded in Brihat Parashara Hora Shastra (BPHS) &amp; Brihat Jataka of Varahamihira</div>
          <div class="cover-date-row">
            <span>Report Generated: ${escapeHtml(preparedDate)}</span>
            <span>·</span>
            <span>AstroKundli · Whole-Sign Sidereal Jyotish</span>
          </div>
        </footer>
      </div>
    </article>

    <!-- COVER PAGE 2: EXECUTIVE ASTROLOGICAL PROFILE & TABLE OF CONTENTS -->
    <article class="print-cover-page print-cover-page--toc">
      <div class="toc-top-bar">
        <div class="toc-top-brand">
          <strong>ASTROKUNDLI</strong> · Executive Astrological Dossier
        </div>
        <div class="toc-top-native">${escapeHtml(k.meta.name)} · ${escapeHtml(k.ascendant.rashi.sa)} Lagna</div>
      </div>

      <section class="exec-profile-section">
        <div class="cover-section-eyebrow">Personalized Executive Snapshot</div>
        <h2 class="cover-section-title">Key Astrological Signatures for ${escapeHtml(k.meta.name)}</h2>

        <div class="exec-highlights-grid">
          <div class="exec-card">
            <div class="exec-card-label">Ascendant &amp; Soul Path (Atmakaraka)</div>
            <div class="exec-card-headline">${escapeHtml(k.ascendant.rashi.sa)} Lagna · AK ${escapeHtml(ak.planet.en)}</div>
            <p class="exec-card-body">
              Lagna Lord <strong>${escapeHtml(k.ascendant.rashi.lord)}</strong> is placed in House ${lagnaLord.house} (${escapeHtml(lagnaLord.rashi.sa)}, ${escapeHtml(lagnaLord.dignity.label)}).
              Your soul significator <strong>${escapeHtml(ak.planet.en)}</strong> (${escapeHtml(ak.planet.degShort)}) sits in House ${ak.planet.house} (${escapeHtml(ak.planet.rashi.sa)}).
            </p>
          </div>

          <div class="exec-card">
            <div class="exec-card-label">Planetary Powerhouse (Shadbala &amp; SAV)</div>
            <div class="exec-card-headline">${escapeHtml(sbStrong.id)} (${sbStrong.totalRupas} Rupas · #1)</div>
            <p class="exec-card-body">
              <strong>${escapeHtml(sbStrong.id)}</strong> leads your chart at ${sbStrong.pctOfRequired}% of BPHS minimum strength.
              Your strongest Ashtakavarga house is <strong>House ${strongestHouse.house} (${escapeHtml(strongestHouse.rashi.sa)})</strong> with <strong>${strongestHouse.bindus} Bindus</strong> out of ${a.ashtakavarga.totalBindus}.
            </p>
          </div>

          <div class="exec-card">
            <div class="exec-card-label">Career, Status &amp; Benefic Axis</div>
            <div class="exec-card-headline">${escapeHtml(ykHeading)}: ${escapeHtml(ykLabel)}</div>
            <p class="exec-card-body">
              Amatyakaraka <strong>${escapeHtml(amk.planet.en)}</strong> occupies House ${amk.planet.house} (${escapeHtml(amk.planet.rashi.sa)}),
              Arudha Lagna falls in <strong>${escapeHtml(a.arudhaLagna.rashi.sa)} (H${a.arudhaLagna.house})</strong>, and <strong>${auspiciousYogasCount} auspicious yogas</strong> are active.
            </p>
          </div>

          <div class="exec-card">
            <div class="exec-card-label">Current Period &amp; 5-Year Peak</div>
            <div class="exec-card-headline">${escapeHtml(activeDashaLabel)} · Peak ${bestYear.year}</div>
            <p class="exec-card-body">
              Running <strong>${escapeHtml(activeDashaLabel)}</strong> (${escapeHtml(activeDashaMeta)}).
              Across your ${a.futureForecast.yearlyTimeline[0].year}–${a.futureForecast.yearlyTimeline[a.futureForecast.yearlyTimeline.length - 1].year} forecast, <strong>${bestYear.year}</strong> scores highest at <strong>${bestYear.score}/100</strong> (${escapeHtml(bestYear.outlook.label)}).
            </p>
          </div>
        </div>
      </section>

      <section class="toc-section">
        <div class="cover-section-eyebrow">Report Directory</div>
        <h2 class="cover-section-title">Contents of This Horoscope Dossier</h2>

        <ol class="toc-list">
          ${tocItems
            .map(
              (item) => `
            <li class="toc-item">
              <span class="toc-roman">${item.num}</span>
              <div class="toc-text">
                <div class="toc-item-title">${escapeHtml(item.title)}</div>
                <div class="toc-item-desc">${escapeHtml(item.desc)}</div>
              </div>
            </li>
          `
            )
            .join('')}
        </ol>
      </section>

      <footer class="toc-methodology">
        <strong>Astronomical &amp; Classical Note:</strong> All planetary longitudes are computed via sidereal ELP-2000/82 lunar theory and JPL J2000 planetary elements using ${escapeHtml(k.meta.ayanamshaSystem.toUpperCase())} Ayanamsha (${escapeHtml(k.meta.ayanamshaFormatted)}) and Whole-Sign Parashari Bhavas. Classical interpretations synthesize <em>Brihat Parashara Hora Shastra</em> and <em>Brihat Jataka</em> for reflective and educational guidance.
      </footer>
    </article>
  `;
}

function renderPrintVargas() {
  const k = state.kundli;
  if (!k || !els.printVargas) return;

  const opts = { lang: state.lang, showDegrees: state.showDegrees };
  const moon = k.planets.find((p) => p.id === 'Moon');
  const lagnaLord = k.planets.find((p) => p.id === k.ascendant.rashi.lord);
  const tenthRashi = RASHIS[(k.ascendant.rashiNum - 1 + 9) % 12];
  const tenthLordD10 = k.charts.d10.placements.find((p) => p.id === tenthRashi.lord);

  const vargottamaList = [];
  if (k.ascendant.rashiNum === k.ascendant.navamshaNum) vargottamaList.push('Lagna');
  for (const p of k.planets) {
    if (p.rashiNum === p.navamshaNum) vargottamaList.push(p.en);
  }

  const vargaTitle = (chart) =>
    state.lang === 'hi' ? chart.titleHi : state.lang === 'kn' ? chart.titleKn : chart.titleEn;

  const renderVargaBlock = (vargaKey, badge, focus, metaText) => {
    const chart = k.charts[vargaKey];
    const northSvg = renderNorthIndianSVG(k, vargaKey, opts);
    const southSvg = renderSouthIndianSVG(k, vargaKey, opts);
    return `
      <article class="print-varga-block">
        <div class="print-varga-head">
          <div>
            <span class="print-varga-badge">${escapeHtml(badge)}</span>
            <h3 class="print-varga-title">${escapeHtml(vargaTitle(chart))}</h3>
            <span class="print-varga-focus">${escapeHtml(focus)}</span>
          </div>
          <div class="print-varga-meta">${escapeHtml(metaText)}</div>
        </div>
        <div class="print-varga-pair">
          <div class="print-varga-col">
            <div class="print-varga-style-label">North Indian (Diamond)</div>
            <div class="print-varga-svg">${northSvg}</div>
          </div>
          <div class="print-varga-col">
            <div class="print-varga-style-label">South Indian (Square)</div>
            <div class="print-varga-svg">${southSvg}</div>
          </div>
        </div>
      </article>
    `;
  };

  const d1Block = renderVargaBlock(
    'd1',
    'D-1 · Rashi',
    'Physical body, temperament, life blueprint & overall natal promise',
    `Lagna: ${k.ascendant.rashi.sa} (${k.ascendant.degShort}) · Lord ${lagnaLord.en} in H${lagnaLord.house} (${lagnaLord.rashi.sa})`
  );

  const d9Block = renderVargaBlock(
    'd9',
    'D-9 · Navamsha',
    'Dharma, marriage, spouse, inner planetary dignity & second half of life',
    `D-9 Lagna: ${k.charts.d9.lagnaRashi.sa} (${k.charts.d9.lagnaRashi.en}) · Vargottama: ${vargottamaList.length ? vargottamaList.join(', ') : 'None'}`
  );

  const chandraBlock = renderVargaBlock(
    'chandra',
    'Chandra · Moon',
    'Emotional mind, mental equanimity & classical Gochara transit reference',
    `Moon Rashi: ${moon.rashi.sa} (${moon.rashi.en}) · ${moon.nakshatra.name} Pada ${moon.pada}`
  );

  const d10Block = renderVargaBlock(
    'd10',
    'D-10 · Dasamsha',
    'Career, profession, karmic status, public authority & life work',
    `D-10 Lagna: ${k.charts.d10.lagnaRashi.sa} (${k.charts.d10.lagnaRashi.en}) · 10th Lord ${tenthRashi.lord} in D-10 H${tenthLordD10.chartHouse} (${RASHIS[tenthLordD10.chartRashiNum - 1].sa})`
  );

  // Cross-Varga Planetary Alignment Table (D-1 · D-9 · Chandra · D-10)
  const d9ById = Object.fromEntries(k.charts.d9.placements.map((p) => [p.id, p]));
  const chById = Object.fromEntries(k.charts.chandra.placements.map((p) => [p.id, p]));
  const d10ById = Object.fromEntries(k.charts.d10.placements.map((p) => [p.id, p]));

  const formatCell = (rashiNum, houseNum) => `${RASHIS[rashiNum - 1].sa} (H${houseNum})`;

  const compareRows = [
    {
      name: 'Ascendant (Lagna)',
      d1: formatCell(k.ascendant.rashiNum, 1),
      d9: formatCell(k.ascendant.navamshaNum, 1),
      ch: formatCell(k.ascendant.rashiNum, ((k.ascendant.rashiNum - moon.rashiNum + 12) % 12) + 1),
      d10: formatCell(k.ascendant.dasamshaNum, 1),
      vargottama: k.ascendant.rashiNum === k.ascendant.navamshaNum,
    },
    ...k.planets.map((p) => ({
      name: `${p.en} (${p.sa})`,
      d1: formatCell(p.rashiNum, p.house),
      d9: formatCell(d9ById[p.id].chartRashiNum, d9ById[p.id].chartHouse),
      ch: formatCell(chById[p.id].chartRashiNum, chById[p.id].chartHouse),
      d10: formatCell(d10ById[p.id].chartRashiNum, d10ById[p.id].chartHouse),
      vargottama: p.rashiNum === p.navamshaNum,
    })),
  ]
    .map(
      (row) => `
      <tr>
        <td><strong>${escapeHtml(row.name)}</strong></td>
        <td>${escapeHtml(row.d1)}</td>
        <td>${escapeHtml(row.d9)}</td>
        <td>${escapeHtml(row.ch)}</td>
        <td>${escapeHtml(row.d10)}</td>
        <td>${row.vargottama ? '<span class="vargottama-tag">★ Vargottama</span>' : '—'}</td>
      </tr>
    `
    )
    .join('');

  els.printVargas.innerHTML = `
    <div class="print-varga-sheet">
      ${d1Block}
      ${d9Block}
    </div>

    <div class="print-varga-sheet print-varga-sheet-break">
      <div class="print-section-eyebrow">Section I (Continued) · Lunar &amp; Career Divisional Charts</div>
      <h2 class="print-varga-sheet-heading">Chandra Kundli &amp; Dasamsha (D-10) — ${escapeHtml(k.meta.name)}</h2>
      ${chandraBlock}
      ${d10Block}
      <div class="print-varga-compare-wrap">
        <div class="print-varga-compare-title">Cross-Varga Planetary Alignment (D-1 · D-9 · Chandra · D-10)</div>
        <table class="jyotish-table print-varga-compare-table">
          <thead>
            <tr>
              <th>Graha</th>
              <th>D-1 (Lagna)</th>
              <th>D-9 (Navamsha)</th>
              <th>Chandra (Moon)</th>
              <th>D-10 (Dasamsha)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>${compareRows}</tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAll() {
  renderSummaryRibbon();
  updateSubpageContext();
  renderCharts();
  renderAnalysisTab();
  renderStrengthPage();
  renderPredictionsTab();
  renderPlanetsTable();
  renderDashaTab();
  renderPanchangTab();
  renderYogasTab();
  renderPrintCover();
  renderChatWindow();
}

function computeAndRender(saveToStorage = true) {
  try {
    showError('');
    const input = readFormInput();
    state.kundli = generateJanamKundli(input);
    state.analysis = generateClassicalAnalysis(state.kundli);
    state.qaHistory = [];
    state.selectedHouse = 1;
    state.hoveredHouse = null;
    updateCoordReadout();
    renderAll();

    if (saveToStorage) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(input));
      } catch {
        // Ignore storage quota errors
      }
    }
  } catch (err) {
    showError(err.message || 'Could not compute chart. Please verify birth inputs.');
  }
}

/* ==========================================================================
   City Autocomplete Controller
   ========================================================================== */
function setupCityAutocomplete() {
  let activeIndex = -1;
  let currentMatches = [];
  let remoteTimer = null;

  const closeList = () => {
    els.cityList.classList.remove('is-open');
    els.inputPlace.setAttribute('aria-expanded', 'false');
    activeIndex = -1;
  };

  const selectCity = (city) => {
    els.inputPlace.value = formatCityLabel(city);
    els.inputLat.value = city.lat.toFixed(4);
    els.inputLon.value = city.lon.toFixed(4);
    els.inputTz.value = city.tz;
    updateCoordReadout();
    closeList();
    computeAndRender();
  };

  const renderMatches = (cities) => {
    currentMatches = cities;
    activeIndex = -1;
    if (!cities.length) {
      closeList();
      return;
    }

    els.cityList.innerHTML = cities
      .map(
        (c, i) => `
        <li class="city-option" role="option" data-idx="${i}">
          <div>
            <div class="city-option-main">${escapeHtml(c.name)}</div>
            <div class="city-option-sub">${escapeHtml([c.state, c.country].filter(Boolean).join(', '))}</div>
          </div>
          <span class="city-option-coords">${c.lat.toFixed(2)}°, ${c.lon.toFixed(2)}° · ${formatUtcOffset(c.tz)}</span>
        </li>
      `
      )
      .join('');

    els.cityList.querySelectorAll('.city-option').forEach((li) => {
      li.addEventListener('mousedown', (e) => {
        e.preventDefault();
        selectCity(currentMatches[Number(li.dataset.idx)]);
      });
    });

    els.cityList.classList.add('is-open');
    els.inputPlace.setAttribute('aria-expanded', 'true');
  };

  els.inputPlace.addEventListener('input', () => {
    const q = els.inputPlace.value;
    const local = searchLocalCities(q, 8);
    renderMatches(local);

    clearTimeout(remoteTimer);
    if (local.length < 2 && q.trim().length >= 3) {
      remoteTimer = setTimeout(async () => {
        const remote = await searchRemoteCities(q);
        if (remote.length && els.inputPlace.value === q) {
          const merged = [...local, ...remote.filter((r) => !local.some((l) => l.name === r.name))];
          renderMatches(merged.slice(0, 8));
        }
      }, 380);
    }
  });

  els.inputPlace.addEventListener('focus', () => {
    if (els.inputPlace.value.trim().length === 0) {
      renderMatches(CITIES.slice(0, 8));
    }
  });

  els.inputPlace.addEventListener('keydown', (e) => {
    if (!els.cityList.classList.contains('is-open')) return;
    const items = els.cityList.querySelectorAll('.city-option');
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % items.length;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + items.length) % items.length;
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      selectCity(currentMatches[activeIndex]);
      return;
    } else if (e.key === 'Escape') {
      closeList();
      return;
    } else {
      return;
    }

    items.forEach((el, i) => el.classList.toggle('is-highlighted', i === activeIndex));
    if (items[activeIndex]) items[activeIndex].scrollIntoView({ block: 'nearest' });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.field')) closeList();
  });
}

/* ==========================================================================
   Event Wiring & Initialization
   ========================================================================== */
function init() {
  setupCityAutocomplete();

  // Form submit
  els.form.addEventListener('submit', (e) => {
    e.preventDefault();
    computeAndRender();
  });

  // Live update when precision selects change
  [els.inputLat, els.inputLon, els.inputTz, els.inputAyanamsha, els.inputNodes].forEach((el) => {
    el.addEventListener('change', () => {
      updateCoordReadout();
      computeAndRender();
    });
  });

  // Advanced precision drawer toggle
  els.btnToggleAdv.addEventListener('click', () => {
    const isOpen = els.advGrid.classList.toggle('is-open');
    els.btnToggleAdv.setAttribute('aria-expanded', String(isOpen));
    els.btnToggleAdv.textContent = isOpen
      ? 'Precision Settings (Coordinates, Timezone & Ayanamsha) ▴'
      : 'Precision Settings (Coordinates, Timezone & Ayanamsha) ▾';
  });

  // Quick Presets
  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = PRESETS[btn.dataset.preset];
      if (!preset) return;
      populateForm(preset);
      computeAndRender();
    });
  });

  // Current Muhurat (Now)
  els.btnNow.addEventListener('click', () => {
    const now = new Date();
    const tzHours = -now.getTimezoneOffset() / 60;
    const pad = (n) => String(n).padStart(2, '0');
    populateForm({
      name: 'Current Muhurat (Prashna)',
      date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
      time: `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`,
      place: els.inputPlace.value.trim() || 'New Delhi, Delhi, India',
      lat: parseFloat(els.inputLat.value) || 28.6139,
      lon: parseFloat(els.inputLon.value) || 77.2090,
      tz: Number.isFinite(tzHours) ? tzHours : 5.5,
      ayanamsha: els.inputAyanamsha.value,
      nodeType: els.inputNodes.value,
    });
    computeAndRender(false);
  });

  // Print / PDF Choice Modal (Only Active Chart/View vs Entire Analysis Report)
  const VIEW_TITLES = {
    analysis: 'Birth Chart Analysis',
    strength: 'Planetary Strength (Shadbala & Ashtakavarga)',
    predictions: 'Future Predictions',
    planets: 'Graha Sthiti (Planetary Positions)',
    dasha: 'Vimshottari Mahadasha & Antardasha',
    panchang: 'Panchang & Avakahada Chakra',
    yogas: 'Yogas & Doshas',
  };

  const getActiveChartInfo = () => {
    const k = state.kundli;
    const chart = k ? k.charts[state.varga] || k.charts.d1 : null;
    const chartTitle = chart
      ? state.lang === 'hi'
        ? chart.titleHi
        : state.lang === 'kn'
        ? chart.titleKn
        : chart.titleEn
      : 'Janam Kundli';
    const styleLabel =
      state.chartStyle === 'north'
        ? 'North Indian'
        : state.chartStyle === 'south'
        ? 'South Indian'
        : 'North & South Indian';
    return { chart, chartTitle, styleLabel };
  };

  const cleanupPrintMode = () => {
    document.body.classList.remove('print-mode-chart', 'print-mode-active-subpage', 'print-mode-full');
  };

  let pendingPrintMode = null;
  let supportCountdownTimer = null;

  const stopSupportCountdown = () => {
    if (supportCountdownTimer) {
      clearInterval(supportCountdownTimer);
      supportCountdownTimer = null;
    }
  };

  const showSelectStep = () => {
    stopSupportCountdown();
    pendingPrintMode = null;
    if (els.printModalTitle) els.printModalTitle.textContent = 'Print / Save as PDF';
    const k = state.kundli;
    if (k && els.printModalContext) {
      const moon = k.planets.find((p) => p.id === 'Moon');
      els.printModalContext.textContent = `${k.meta.name} · ${k.ascendant.rashi.sa} Lagna · ${moon.rashi.sa} Rashi`;
    }
    if (els.printStepSelect) els.printStepSelect.hidden = false;
    if (els.printStepSupport) els.printStepSupport.hidden = true;
  };

  const showSupportStep = (mode) => {
    stopSupportCountdown();
    pendingPrintMode = mode;

    if (els.printModalTitle) els.printModalTitle.textContent = 'Support AstroKundli';
    if (els.printModalContext) {
      const targetLabel =
        mode === 'full'
          ? 'Entire Analysis Report'
          : state.currentView === 'home'
          ? getActiveChartInfo().chartTitle
          : VIEW_TITLES[state.currentView] || 'Active Report';
      els.printModalContext.textContent = `Prepared: ${targetLabel}`;
    }

    if (els.printStepSelect) els.printStepSelect.hidden = true;
    if (els.printStepSupport) els.printStepSupport.hidden = false;

    const totalSec = 5;
    let remaining = totalSec;

    if (els.printSkipCountdown) els.printSkipCountdown.hidden = false;
    if (els.btnSkipToPrint) els.btnSkipToPrint.hidden = true;
    if (els.printSkipCountdownText) {
      els.printSkipCountdownText.textContent = `Skip to Print available in ${remaining}s…`;
    }
    if (els.printSkipProgress) {
      els.printSkipProgress.style.transition = 'none';
      els.printSkipProgress.style.width = '0%';
      // Trigger smooth 5-second linear progress bar fill on next frame
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (els.printSkipProgress) {
            els.printSkipProgress.style.transition = `width ${totalSec}s linear`;
            els.printSkipProgress.style.width = '100%';
          }
        });
      });
    }

    supportCountdownTimer = setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        if (els.printSkipCountdownText) {
          els.printSkipCountdownText.textContent = `Skip to Print available in ${remaining}s…`;
        }
      } else {
        stopSupportCountdown();
        if (els.printSkipCountdown) els.printSkipCountdown.hidden = true;
        if (els.btnSkipToPrint) {
          els.btnSkipToPrint.hidden = false;
          els.btnSkipToPrint.focus();
        }
      }
    }, 1000);
  };

  const openPrintModal = () => {
    if (!els.printModal) {
      window.print();
      return;
    }

    showSelectStep();

    if (state.currentView === 'home') {
      const { chartTitle, styleLabel } = getActiveChartInfo();
      if (els.printActiveBadge) els.printActiveBadge.textContent = `Active · ${styleLabel}`;
      if (els.printActiveTitle) els.printActiveTitle.textContent = `Only ${chartTitle}`;
      if (els.printActiveDesc) {
        els.printActiveDesc.textContent = `Prints only your currently active ${chartTitle} (${styleLabel}) with the birth details banner and summary ribbon.`;
      }
    } else {
      const viewTitle = VIEW_TITLES[state.currentView] || 'Current Report';
      if (els.printActiveBadge) els.printActiveBadge.textContent = 'Active Page';
      if (els.printActiveTitle) els.printActiveTitle.textContent = `Only ${viewTitle}`;
      if (els.printActiveDesc) {
        els.printActiveDesc.textContent = `Prints only the currently open ${viewTitle} section with the formal birth details header.`;
      }
    }

    els.printModal.hidden = false;
    setTimeout(() => els.btnPrintFull?.focus(), 40);
  };

  const closePrintModal = () => {
    stopSupportCountdown();
    if (els.printModal) els.printModal.hidden = true;
    if (els.printStepSelect) els.printStepSelect.hidden = false;
    if (els.printStepSupport) els.printStepSupport.hidden = true;
  };

  const triggerPrint = (mode) => {
    closePrintModal();
    cleanupPrintMode();
    const isFull = mode === 'full';
    const isHome = state.currentView === 'home';

    if (isFull) {
      document.body.classList.add('print-mode-full');
      renderPrintCover();
      renderPrintVargas();
    } else if (isHome) {
      renderCharts();
      document.body.classList.add('print-mode-chart');
    } else {
      document.body.classList.add('print-mode-active-subpage');
    }

    const k = state.kundli;
    if (k && els.printBanner) {
      let eyebrow = '';
      let heading = `Janam Kundli — ${escapeHtml(k.meta.name)}`;

      if (isFull) {
        eyebrow = `<div class="print-section-eyebrow">Section I · Divisional Horoscope Charts</div>`;
        heading = `Lagna (D-1) &amp; Navamsha (D-9) Charts — ${escapeHtml(k.meta.name)}`;
      } else if (isHome) {
        const { chartTitle, styleLabel } = getActiveChartInfo();
        eyebrow = `<div class="print-section-eyebrow">${escapeHtml(styleLabel)} Chart</div>`;
        heading = `${escapeHtml(chartTitle)} — ${escapeHtml(k.meta.name)}`;
      } else {
        const viewTitle = VIEW_TITLES[state.currentView] || 'Horoscope Report';
        heading = `${escapeHtml(viewTitle)} — ${escapeHtml(k.meta.name)}`;
      }

      els.printBanner.innerHTML = `
        ${eyebrow}
        <h1 style="font-size:1.52rem;margin-bottom:4px;">${heading}</h1>
        <p style="margin:0;font-size:0.82rem;color:#4E4036;">
          DOB: ${String(k.meta.day).padStart(2, '0')}/${String(k.meta.month).padStart(2, '0')}/${k.meta.year}
          &nbsp;·&nbsp; TOB: ${String(k.meta.hour).padStart(2, '0')}:${String(k.meta.minute).padStart(2, '0')}:${String(k.meta.second).padStart(2, '0')} (${formatUtcOffset(k.meta.tzOffset)})
          &nbsp;·&nbsp; Place: ${escapeHtml(k.meta.place)} (${k.meta.lat.toFixed(2)}°, ${k.meta.lon.toFixed(2)}°)
          &nbsp;·&nbsp; Ayanamsha: ${k.meta.ayanamshaSystem.toUpperCase()} (${k.meta.ayanamshaFormatted})
        </p>
      `;
    }

    // Allow the modal to close cleanly before the browser opens the print dialog
    requestAnimationFrame(() => {
      setTimeout(() => {
        window.print();
      }, 60);
    });
  };

  window.addEventListener('afterprint', cleanupPrintMode);
  if (window.matchMedia) {
    const printMql = window.matchMedia('print');
    const onMqlChange = (e) => {
      if (!e.matches) cleanupPrintMode();
    };
    if (printMql.addEventListener) printMql.addEventListener('change', onMqlChange);
  }

  els.btnPrint.addEventListener('click', openPrintModal);
  els.printModalClose?.addEventListener('click', closePrintModal);
  els.printModalCancel?.addEventListener('click', closePrintModal);
  els.btnPrintChart?.addEventListener('click', () => showSupportStep('chart'));
  els.btnPrintFull?.addEventListener('click', () => showSupportStep('full'));
  els.btnSupportBack?.addEventListener('click', showSelectStep);
  els.btnSkipToPrint?.addEventListener('click', () => {
    const modeToRun = pendingPrintMode || 'chart';
    triggerPrint(modeToRun);
  });
  els.printModal?.addEventListener('click', (e) => {
    if (e.target === els.printModal) closePrintModal();
  });

  // Script language switch (English / Hindi / Kannada)
  const LANG_KEY = 'astrokundli:lang:v1';
  const BRAND_TAGLINES = {
    en: 'Clarity Written in the Cosmos',
    hi: 'ब्रह्मांड में लिखी स्पष्टता',
    kn: 'ಬ್ರಹ್ಮಾಂಡದಲ್ಲಿ ಬರೆದ ಸ್ಪಷ್ಟತೆ',
  };
  const brandTaglineEl = document.getElementById('brand-tagline');

  const setLang = (lang, skipRender = false) => {
    const safeLang = ['en', 'hi', 'kn'].includes(lang) ? lang : 'en';
    state.lang = safeLang;
    els.langEn.classList.toggle('is-active', safeLang === 'en');
    els.langHi.classList.toggle('is-active', safeLang === 'hi');
    els.langKn.classList.toggle('is-active', safeLang === 'kn');
    els.langEn.setAttribute('aria-pressed', String(safeLang === 'en'));
    els.langHi.setAttribute('aria-pressed', String(safeLang === 'hi'));
    els.langKn.setAttribute('aria-pressed', String(safeLang === 'kn'));
    if (brandTaglineEl) {
      brandTaglineEl.textContent = BRAND_TAGLINES[safeLang];
    }
    document.title = `AstroKundli — ${BRAND_TAGLINES[safeLang]}`;
    try {
      localStorage.setItem(LANG_KEY, safeLang);
    } catch {
      // ignore storage errors
    }
    if (!skipRender) renderAll();
  };
  els.langEn.addEventListener('click', () => setLang('en'));
  els.langHi.addEventListener('click', () => setLang('hi'));
  els.langKn.addEventListener('click', () => setLang('kn'));

  // Chart style switcher (Both / North Indian / South Indian)
  document.querySelectorAll('[data-style]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.chartStyle = btn.dataset.style;
      document.querySelectorAll('[data-style]').forEach((b) => {
        const active = b.dataset.style === state.chartStyle;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderCharts();
    });
  });

  // Divisional chart switcher (D-1 / D-9 / Chandra / D-10)
  document.querySelectorAll('[data-varga]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.varga = btn.dataset.varga;
      document.querySelectorAll('[data-varga]').forEach((b) => {
        const active = b.dataset.varga === state.varga;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderCharts();
    });
  });

  // Show Degrees toggle
  els.toggleDegrees.addEventListener('change', () => {
    state.showDegrees = els.toggleDegrees.checked;
    renderCharts();
  });

  // Chart SVG / PNG Downloads
  const slugify = (s) =>
    (s || 'kundli')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'kundli';

  els.exportNorthSvg.addEventListener('click', () => {
    if (!state.lastNorthSvg || !state.kundli) return;
    downloadSVG(state.lastNorthSvg, `${slugify(state.kundli.meta.name)}-${state.varga}-north-indian.svg`);
  });
  els.exportNorthPng.addEventListener('click', () => {
    if (!state.lastNorthSvg || !state.kundli) return;
    downloadPNG(state.lastNorthSvg, `${slugify(state.kundli.meta.name)}-${state.varga}-north-indian.png`);
  });
  els.exportSouthSvg.addEventListener('click', () => {
    if (!state.lastSouthSvg || !state.kundli) return;
    downloadSVG(state.lastSouthSvg, `${slugify(state.kundli.meta.name)}-${state.varga}-south-indian.svg`);
  });
  els.exportSouthPng.addEventListener('click', () => {
    if (!state.lastSouthSvg || !state.kundli) return;
    downloadPNG(state.lastSouthSvg, `${slugify(state.kundli.meta.name)}-${state.varga}-south-indian.png`);
  });

  // Dedicated Report Page Navigation Buttons
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.nav));
  });

  if (els.btnBackHome) {
    els.btnBackHome.addEventListener('click', () => navigateTo('home'));
  }

  if (els.brandHomeLink) {
    els.brandHomeLink.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo('home');
    });
  }

  window.addEventListener('hashchange', () => {
    const hashView = window.location.hash.replace(/^#/, '');
    navigateTo(VALID_VIEWS.includes(hashView) ? hashView : 'home', false);
  });

  // Pop-Up Interactive Jyotishi Chat Window Triggers
  [
    document.getElementById('btn-open-chat-header'),
    document.getElementById('btn-open-chat-home'),
    document.getElementById('btn-open-chat-subpage'),
    document.getElementById('btn-open-chat-predictions'),
    els.chatFab,
  ].forEach((btn) => {
    if (btn) btn.addEventListener('click', openChat);
  });

  if (els.chatCloseBtn) {
    els.chatCloseBtn.addEventListener('click', closeChat);
  }

  if (els.chatClearBtn) {
    els.chatClearBtn.addEventListener('click', () => {
      state.qaHistory = [];
      renderChatWindow();
      els.chatInput?.focus();
    });
  }

  if (els.chatForm) {
    els.chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      sendChatMessage(els.chatInput?.value || '');
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (els.printModal && !els.printModal.hidden) {
        closePrintModal();
      } else if (state.chatOpen) {
        closeChat();
      }
    }
  });

  // Restore saved script language
  try {
    const savedLang = localStorage.getItem(LANG_KEY);
    if (savedLang) setLang(savedLang, true);
  } catch {
    // ignore
  }

  // Restore last saved birth input or load default sample
  let initialData = PRESETS['sample-delhi'];
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.date && parsed.time && Number.isFinite(parsed.lat)) {
        initialData = parsed;
      }
    }
  } catch {
    // Fallback to default preset
  }

  populateForm(initialData);
  computeAndRender(false);

  // Respect direct hash URL on load (e.g. #analysis, #predictions, #dasha)
  const initialHash = window.location.hash.replace(/^#/, '');
  navigateTo(VALID_VIEWS.includes(initialHash) ? initialHash : 'home', false);
}

init();
