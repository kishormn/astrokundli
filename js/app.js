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
  chartStyle: 'both', // 'both' | 'north' | 'south'
  varga: 'd1',        // 'd1' | 'd9' | 'chandra' | 'd10'
  lang: 'en',         // 'en' | 'hi'
  showDegrees: true,
  selectedHouse: 1,
  hoveredHouse: null,
  lastNorthSvg: '',
  lastSouthSvg: '',
};

// DOM References
const els = {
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
  predictionsContainer: document.getElementById('predictions-container'),
  planetsTbody: document.getElementById('planets-tbody'),
  dashaContainer: document.getElementById('dasha-container'),
  panchangContainer: document.getElementById('panchang-container'),
  yogasContainer: document.getElementById('yogas-container'),
  printBanner: document.getElementById('print-banner'),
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
    let fill = isLagna ? '#FAF0E6' : '#FCFBF7';
    if (state.hoveredHouse === h) fill = '#F5E6D3';
    if (state.selectedHouse === h) fill = '#F3DFC8';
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
  'When will I see a major career breakthrough or promotion?',
  'What does my chart say about marriage & relationship timing?',
  'How will my finances & investments perform in 2027?',
  'Are there strong chances of foreign travel or relocation?',
  'Is buying a home or property favored for me soon?',
  'How is my health and peace of mind right now?',
];

function renderOracleAnswerCard(item) {
  const windowsHtml = item.timingWindows.length
    ? `
      <div class="oracle-windows">
        ${item.timingWindows
          .map(
            (w, idx) => `
          <div class="oracle-window-card ${idx === 0 ? 'is-top' : ''}">
            <div class="oracle-window-dasha">
              ${idx === 0 ? '★ ' : ''}${escapeHtml(w.mahaLord)} – ${escapeHtml(w.antarLord)}
            </div>
            <div class="oracle-window-dates">${escapeHtml(w.startLabel)} → ${escapeHtml(w.endLabel)}</div>
            <div class="oracle-window-note">${escapeHtml(w.transitTag)}</div>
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
    <article class="oracle-answer-card">
      <div class="oracle-q-row">
        <h4 class="oracle-q-text">“${escapeHtml(item.question)}”</h4>
        <div class="oracle-badges">
          <span class="source-tag">${escapeHtml(item.domain.label)}</span>
          <span class="status-pill status--${item.verdict.code}">${escapeHtml(item.verdict.label)} · ${item.combinedScore}/100</span>
        </div>
      </div>

      <p class="oracle-answer-text">${escapeHtml(item.answer)}</p>

      ${windowsHtml}

      <div class="oracle-guidance">
        <strong>Jyotish Guidance:</strong> ${escapeHtml(item.guidance)}
      </div>

      <details class="oracle-evidence-toggle">
        <summary>Inspect Natal, Ashtakavarga &amp; Live Prashna Basis (${escapeHtml(item.source)} · ${escapeHtml(item.askedAtLabel)})</summary>
        <ul class="oracle-evidence-list">${evidenceHtml}</ul>
      </details>
    </article>
  `;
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

  const chipsHtml = QUICK_QUESTIONS.map(
    (q) => `<button type="button" class="oracle-chip" data-oracle-q="${escapeHtml(q)}">${escapeHtml(q)}</button>`
  ).join('');

  const answersHtml = state.qaHistory.length
    ? `<div class="oracle-answers">${state.qaHistory.map(renderOracleAnswerCard).join('')}</div>`
    : '';

  const oracleHtml = `
    <div class="oracle-box">
      <div class="oracle-head">
        <h3>Ask a Question About Your Future (Prashna &amp; Natal Oracle)</h3>
        ${state.qaHistory.length ? '<button type="button" id="btn-clear-oracle" class="btn btn-xs">Clear Answers</button>' : '<span class="source-tag">Natal BPHS + Live Prashna + Double Transit</span>'}
      </div>
      <p class="oracle-sub">
        Ask any question about career, marriage, finances, foreign travel, property, education, health, or a specific year (e.g. 2027). The engine evaluates your natal houses, 337-Bindu Ashtakavarga, upcoming Antardashas, Jupiter–Saturn transits, and a live Horary (Prashna) chart cast at this exact moment.
      </p>
      <form id="oracle-form" class="oracle-form">
        <input
          type="text"
          id="oracle-input"
          class="oracle-input"
          placeholder="Ask your question — e.g. When will I get promoted? How is 2027 for marriage or wealth?"
          autocomplete="off"
          required
        />
        <button type="submit" id="btn-oracle-submit" class="btn btn-primary">Predict</button>
      </form>
      <div class="oracle-chips" aria-label="Suggested questions">${chipsHtml}</div>
      ${answersHtml}
    </div>
  `;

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
    ${oracleHtml}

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

  // Wire up interactive Oracle form & quick-ask chips
  const oracleForm = document.getElementById('oracle-form');
  const oracleInput = document.getElementById('oracle-input');
  const clearBtn = document.getElementById('btn-clear-oracle');

  const askAndRender = (qText) => {
    const clean = (qText || '').trim();
    if (!clean) return;
    const result = answerAstroQuestion(clean, state.kundli, state.analysis, new Date());
    state.qaHistory.unshift(result);
    if (state.qaHistory.length > 8) state.qaHistory.pop();
    renderPredictionsTab();
  };

  if (oracleForm && oracleInput) {
    oracleForm.addEventListener('submit', (e) => {
      e.preventDefault();
      askAndRender(oracleInput.value);
    });
  }

  els.predictionsContainer.querySelectorAll('[data-oracle-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      askAndRender(btn.dataset.oracleQ);
    });
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      state.qaHistory = [];
      renderPredictionsTab();
    });
  }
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

function renderAll() {
  renderSummaryRibbon();
  renderCharts();
  renderAnalysisTab();
  renderPredictionsTab();
  renderPlanetsTable();
  renderDashaTab();
  renderPanchangTab();
  renderYogasTab();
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

  // Print / PDF
  els.btnPrint.addEventListener('click', () => window.print());

  // Script language switch (English / Hindi / Kannada)
  const LANG_KEY = 'astrokundli:lang:v1';
  const setLang = (lang, skipRender = false) => {
    const safeLang = ['en', 'hi', 'kn'].includes(lang) ? lang : 'en';
    state.lang = safeLang;
    els.langEn.classList.toggle('is-active', safeLang === 'en');
    els.langHi.classList.toggle('is-active', safeLang === 'hi');
    els.langKn.classList.toggle('is-active', safeLang === 'kn');
    els.langEn.setAttribute('aria-pressed', String(safeLang === 'en'));
    els.langHi.setAttribute('aria-pressed', String(safeLang === 'hi'));
    els.langKn.setAttribute('aria-pressed', String(safeLang === 'kn'));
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

  // Analysis Tabs
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tabId = btn.dataset.tab;
      document.querySelectorAll('[data-tab]').forEach((b) => {
        const active = b.dataset.tab === tabId;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.tab-pane').forEach((pane) => {
        pane.classList.toggle('is-active', pane.id === `pane-${tabId}`);
      });
    });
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
}

init();
