/**
 * Interactive Jyotish Question-Answering & Prediction Engine ("Ask the Jyotishi").
 *
 * Combines four classical pillars 100% locally in the browser:
 * 1. Natal Promise (BPHS Ch. 11–24, 26, 27, 34, 45 & Brihat Jataka Ch. 9–10)
 * 2. Exact Vimshottari Mahadasha / Antardasha Timing Scan (next 10 years)
 * 3. Real Astronomical Gochara & Jupiter–Saturn Double Transit Activation
 * 4. Live Prashna (Horary) Moment Chart cast at the exact second the question is asked
 */

import { computeSiderealChart } from './ephemeris.js';
import { RASHIS, HOUSE_INFO, longitudeDetails, formatShortDate } from './jyotish.js';

const DOMAINS = [
  {
    id: 'career',
    label: 'Career, Promotion & Business',
    keywords: [
      'career', 'job', 'work', 'promotion', 'business', 'startup', 'company',
      'profession', 'office', 'boss', 'switch', 'hired', 'interview', 'ceo',
      'livelihood', 'role', 'salary', 'appraisal', 'workplace', 'entrepreneur',
    ],
    primaryHouse: 10,
    supportingHouses: [6, 11, 2],
    karakas: ['Saturn', 'Sun', 'Mercury'],
    varga: 'd10',
    source: 'Brihat Jataka Ch. 10 (Karmajiva) & BPHS Ch. 21',
  },
  {
    id: 'marriage',
    label: 'Marriage, Love & Partnerships',
    keywords: [
      'marriage', 'marry', 'married', 'spouse', 'wife', 'husband', 'love',
      'relationship', 'partner', 'wedding', 'divorce', 'romance', 'dating',
      'soulmate', 'engaged', 'engagement', 'girlfriend', 'boyfriend', 'match',
    ],
    primaryHouse: 7,
    supportingHouses: [2, 11, 5],
    karakas: ['Venus', 'Jupiter'],
    varga: 'd9',
    source: 'BPHS Ch. 18 (Yuvati Bhava) & Navamsha D-9',
  },
  {
    id: 'wealth',
    label: 'Wealth, Finances & Investments',
    keywords: [
      'money', 'wealth', 'finance', 'financial', 'rich', 'income', 'invest',
      'investment', 'stock', 'profit', 'debt', 'loan', 'savings', 'millionaire',
      'prosperity', 'earning', 'fortune', 'cash', 'asset', 'assets',
    ],
    primaryHouse: 2,
    supportingHouses: [11, 5, 9],
    karakas: ['Jupiter', 'Venus'],
    varga: 'd1',
    source: 'BPHS Ch. 13, 22, 41 (Dhana Yoga) & Brihat Jataka Ch. 9',
  },
  {
    id: 'foreign',
    label: 'Foreign Travel, Visa & Relocation',
    keywords: [
      'foreign', 'abroad', 'overseas', 'travel', 'visa', 'immigration', 'relocate',
      'relocation', 'move', 'settle', 'country', 'usa', 'uk', 'canada', 'europe',
      'australia', 'dubai', 'international', 'shift', 'migration',
    ],
    primaryHouse: 12,
    supportingHouses: [9, 3, 7],
    karakas: ['Rahu', 'Moon', 'Saturn'],
    varga: 'd1',
    source: 'BPHS Ch. 20 & 23 (Vyaya & Dharma Bhava)',
  },
  {
    id: 'property',
    label: 'Home, Real Estate & Vehicles',
    keywords: [
      'house', 'home', 'property', 'real estate', 'flat', 'apartment', 'land',
      'plot', 'car', 'vehicle', 'buy a house', 'mother', 'domestic', 'construction',
    ],
    primaryHouse: 4,
    supportingHouses: [2, 11, 9],
    karakas: ['Mars', 'Venus', 'Moon'],
    varga: 'd1',
    source: 'BPHS Ch. 15 (Sukha Bhava) & Ashtakavarga',
  },
  {
    id: 'education',
    label: 'Education, Exams & Higher Learning',
    keywords: [
      'study', 'studies', 'education', 'exam', 'exams', 'degree', 'college',
      'university', 'phd', 'masters', 'mba', 'learning', 'scholarship', 'admission',
      'pass', 'research', 'academic', 'certification',
    ],
    primaryHouse: 5,
    supportingHouses: [4, 9, 2],
    karakas: ['Mercury', 'Jupiter'],
    varga: 'd1',
    source: 'BPHS Ch. 15, 16 & 20 (Vidya & Dharma)',
  },
  {
    id: 'children',
    label: 'Children & Progeny',
    keywords: [
      'child', 'children', 'baby', 'son', 'daughter', 'pregnancy', 'pregnant',
      'progeny', 'kids', 'parenthood', 'conceive', 'fertility',
    ],
    primaryHouse: 5,
    supportingHouses: [9, 2, 11],
    karakas: ['Jupiter'],
    varga: 'd9',
    source: 'BPHS Ch. 16 (Putra Bhava) & Saptamsha/Navamsha',
  },
  {
    id: 'health',
    label: 'Health, Vitality & Recovery',
    keywords: [
      'health', 'illness', 'sick', 'disease', 'recovery', 'mental', 'stress',
      'anxiety', 'sleep', 'energy', 'vitality', 'surgery', 'hospital', 'fitness',
      'longevity', 'peace of mind', 'wellbeing',
    ],
    primaryHouse: 1,
    supportingHouses: [6, 8, 4],
    karakas: ['Sun', 'Moon', 'Mars'],
    varga: 'd1',
    source: 'BPHS Ch. 12, 17 & 19 (Tanu & Ari Bhava)',
  },
  {
    id: 'spirituality',
    label: 'Spirituality, Purpose & Inner Growth',
    keywords: [
      'spiritual', 'spirituality', 'purpose', 'dharma', 'moksha', 'meditation',
      'karma', 'soul', 'guru', 'temple', 'pilgrimage', 'enlightenment', 'destiny',
    ],
    primaryHouse: 9,
    supportingHouses: [12, 5, 1],
    karakas: ['Jupiter', 'Ketu'],
    varga: 'd9',
    source: 'BPHS Ch. 20, 23 & 32 (Atmakaraka & Dharma)',
  },
  {
    id: 'litigation',
    label: 'Competition, Legal Matters & Obstacles',
    keywords: [
      'legal', 'court', 'lawsuit', 'case', 'litigation', 'enemy', 'enemies',
      'competitor', 'competition', 'dispute', 'win', 'victory', 'problem', 'obstacle',
    ],
    primaryHouse: 6,
    supportingHouses: [11, 1, 10],
    karakas: ['Mars', 'Saturn'],
    varga: 'd1',
    source: 'BPHS Ch. 17 (Ari Bhava) & Upachaya Strength',
  },
];

const GENERAL_DOMAIN = {
  id: 'general',
  label: 'Overall Life Path & Upcoming Period',
  primaryHouse: 1,
  supportingHouses: [9, 10, 11],
  karakas: ['Jupiter', 'Sun', 'Moon'],
  varga: 'd1',
  source: 'BPHS Ch. 12, 34 & Brihat Jataka Ch. 9',
};

function houseDist(fromRashi, toRashi) {
  return ((toRashi - fromRashi + 12) % 12) + 1;
}

/**
 * Detect primary life domain, optional secondary domain, and target year/horizon from natural language.
 */
export function parseQuestion(questionText, referenceDate = new Date()) {
  const raw = (questionText || '').trim();
  const q = raw.toLowerCase();

  const scored = DOMAINS.map((dom) => {
    let hits = 0;
    for (const kw of dom.keywords) {
      if (kw.includes(' ')) {
        if (q.includes(kw)) hits += 3;
      } else {
        const re = new RegExp(`\\b${kw}\\b`, 'i');
        if (re.test(q)) hits += 2;
        else if (q.includes(kw) && kw.length >= 5) hits += 1;
      }
    }
    return { domain: dom, hits };
  }).filter((s) => s.hits > 0);

  scored.sort((a, b) => b.hits - a.hits);

  const primary = scored.length > 0 ? scored[0].domain : GENERAL_DOMAIN;
  const secondary = scored.length > 1 ? scored[1].domain : null;

  // Detect explicit year (e.g. "in 2027", "during 2028")
  const yearMatch = q.match(/\b(20[2-4][0-9])\b/);
  const nowYear = referenceDate.getUTCFullYear();
  let targetYear = yearMatch ? Number(yearMatch[1]) : null;
  if (!targetYear && /\bnext year\b/.test(q)) targetYear = nowYear + 1;
  if (!targetYear && /\b(this year|current year)\b/.test(q)) targetYear = nowYear;

  const isTimingQuestion =
    /\b(when|which year|which month|how soon|timeline|timing|next \d|upcoming|soon)\b/.test(q) ||
    targetYear !== null;

  return {
    raw,
    domain: primary,
    secondaryDomain: secondary,
    targetYear,
    isTimingQuestion,
  };
}

/**
 * Cast a live Prashna (Horary) moment chart for the exact instant the question is asked.
 */
function castPrashnaMoment(kundli, domain, referenceDate) {
  const prashnaRaw = computeSiderealChart({
    year: referenceDate.getUTCFullYear(),
    month: referenceDate.getUTCMonth() + 1,
    day: referenceDate.getUTCDate(),
    hour: referenceDate.getUTCHours(),
    minute: referenceDate.getUTCMinutes(),
    second: referenceDate.getUTCSeconds(),
    tzOffset: 0,
    lat: kundli.meta.lat,
    lon: kundli.meta.lon,
    ayanamsha: kundli.meta.ayanamshaSystem,
    nodeType: kundli.meta.nodeType,
  });

  const pAsc = longitudeDetails(prashnaRaw.ascendant.siderealLon);
  const pMoonRaw = prashnaRaw.planets.find((p) => p.id === 'Moon');
  const pMoon = longitudeDetails(pMoonRaw.siderealLon);
  const pJupRaw = prashnaRaw.planets.find((p) => p.id === 'Jupiter');
  const pJup = longitudeDetails(pJupRaw.siderealLon);

  const pLagnaLordId = pAsc.rashi.lord;
  const pLagnaLordRaw = prashnaRaw.planets.find((p) => p.id === pLagnaLordId);
  const pLagnaLord = longitudeDetails(pLagnaLordRaw.siderealLon);
  const pLagnaLordHouse = houseDist(pAsc.rashiNum, pLagnaLord.rashiNum);

  const pMoonHouse = houseDist(pAsc.rashiNum, pMoon.rashiNum);
  const pJupHouse = houseDist(pAsc.rashiNum, pJup.rashiNum);

  // Classical Prashna favorability: Lagna lord or Moon in Kendra/Trikona/11th, or Jupiter aspecting Prashna Lagna/target house
  let prashnaScore = 50;
  if ([1, 4, 5, 7, 9, 10, 11].includes(pLagnaLordHouse)) prashnaScore += 16;
  else if ([6, 8, 12].includes(pLagnaLordHouse)) prashnaScore -= 12;

  if ([1, 2, 4, 5, 7, 9, 10, 11].includes(pMoonHouse)) prashnaScore += 12;
  else if ([6, 8, 12].includes(pMoonHouse)) prashnaScore -= 10;

  // Check if Prashna Jupiter aspects Prashna Lagna or target domain house
  const pJupAspects = [
    pJupHouse,
    ((pJupHouse - 1 + 4) % 12) + 1,
    ((pJupHouse - 1 + 6) % 12) + 1,
    ((pJupHouse - 1 + 8) % 12) + 1,
  ];
  const jupBlessesPrashna =
    pJupAspects.includes(1) || pJupAspects.includes(domain.primaryHouse);
  if (jupBlessesPrashna) prashnaScore += 14;

  const signal =
    prashnaScore >= 68
      ? 'Supportive Horary Signal'
      : prashnaScore >= 48
      ? 'Balanced Horary Signal'
      : 'Cautious / Delayed Horary Signal';

  return {
    ascRashi: pAsc.rashi,
    lagnaLordId: pLagnaLordId,
    lagnaLordHouse: pLagnaLordHouse,
    moonRashi: pMoon.rashi,
    moonNakshatra: pMoon.nakshatra.name,
    moonHouse: pMoonHouse,
    jupBlessesPrashna,
    score: Math.max(20, Math.min(95, prashnaScore)),
    signal,
  };
}

/**
 * Check if a planet activates a target house via placement or full Parashari aspect.
 */
function transitActivatesHouse(transitRashiNum, lagnaRashiNum, planetId, targetHouse) {
  const tHouse = houseDist(lagnaRashiNum, transitRashiNum);
  const reached = [tHouse, ((tHouse - 1 + 6) % 12) + 1];
  if (planetId === 'Jupiter') {
    reached.push(((tHouse - 1 + 4) % 12) + 1, ((tHouse - 1 + 8) % 12) + 1);
  } else if (planetId === 'Saturn') {
    reached.push(((tHouse - 1 + 2) % 12) + 1, ((tHouse - 1 + 9) % 12) + 1);
  }
  return { tHouse, activates: reached.includes(targetHouse) };
}

/**
 * Find the strongest upcoming Vimshottari Antardasha windows & Jupiter–Saturn transit activations
 * for a given domain over the next 8 years (or centered around a requested target year).
 */
function findTimingWindows(kundli, analysis, domain, targetYear, referenceDate) {
  const lagnaNum = kundli.ascendant.rashiNum;
  const profilesById = Object.fromEntries(analysis.planetaryProfiles.map((p) => [p.id, p]));
  const lordOf = (h) => RASHIS[((lagnaNum - 1 + h - 1) % 12)].lord;

  const relevantHouses = [domain.primaryHouse, ...domain.supportingHouses];
  const primaryLord = lordOf(domain.primaryHouse);
  const supportLords = domain.supportingHouses.map(lordOf);
  const occupants = kundli.planets
    .filter((p) => relevantHouses.includes(p.house))
    .map((p) => p.id);

  // Score how strongly a planet activates this specific domain
  const domainAffinity = (planetId) => {
    let pts = 0;
    const reasons = [];
    if (planetId === primaryLord) {
      pts += 34;
      reasons.push(`lord of House ${domain.primaryHouse}`);
    }
    if (supportLords.includes(planetId)) {
      pts += 18;
      reasons.push('supporting house lord');
    }
    if (occupants.includes(planetId)) {
      const p = profilesById[planetId].planet;
      pts += p.house === domain.primaryHouse ? 26 : 14;
      reasons.push(`occupies House ${p.house}`);
    }
    if (domain.karakas.includes(planetId)) {
      pts += 16;
      reasons.push('natural significator (Karaka)');
    }
    if (analysis.lagnaRoles.yogakarakas.includes(planetId)) {
      pts += 18;
      reasons.push('Lagna Yogakaraka');
    } else if (analysis.lagnaRoles.benefics.includes(planetId)) {
      pts += 8;
    }
    const prof = profilesById[planetId];
    if (prof) {
      pts += Math.round((prof.score - 50) * 0.25);
    }
    return { pts, reasons };
  };

  const nowMs = referenceDate.getTime();
  const scanEndMs = Date.UTC(
    (targetYear ? Math.max(targetYear + 2, referenceDate.getUTCFullYear() + 6) : referenceDate.getUTCFullYear() + 8),
    11,
    31
  );

  // Gather candidate Antardasha windows from now through scanEndMs
  const candidates = [];
  for (const m of kundli.dasha.mahadashas) {
    const mAff = domainAffinity(m.lord);
    for (const a of m.antardashas) {
      if (a.endMs < nowMs || a.startMs > scanEndMs) continue;
      if (targetYear) {
        const yStart = Date.UTC(targetYear, 0, 1);
        const yEnd = Date.UTC(targetYear, 11, 31, 23, 59, 59);
        // Keep windows in or adjacent (+/- 1 yr) to requested target year
        if (a.endMs < Date.UTC(targetYear - 1, 0, 1) || a.startMs > Date.UTC(targetYear + 1, 11, 31)) {
          continue;
        }
        const overlapsTarget = a.endMs >= yStart && a.startMs <= yEnd;
        const aAff = domainAffinity(a.lord);
        candidates.push({
          mahaLord: m.lord,
          antarLord: a.lord,
          startMs: a.startMs,
          endMs: a.endMs,
          startLabel: a.startLabel,
          endLabel: a.endLabel,
          isCurrent: a.isCurrent,
          overlapsTarget,
          score: mAff.pts * 0.45 + aAff.pts * 0.75 + (overlapsTarget ? 22 : 0),
          reasons: [...new Set([...aAff.reasons, ...mAff.reasons])].slice(0, 3),
        });
      } else {
        const aAff = domainAffinity(a.lord);
        candidates.push({
          mahaLord: m.lord,
          antarLord: a.lord,
          startMs: a.startMs,
          endMs: a.endMs,
          startLabel: a.startLabel,
          endLabel: a.endLabel,
          isCurrent: a.isCurrent,
          overlapsTarget: false,
          score: mAff.pts * 0.45 + aAff.pts * 0.75,
          reasons: [...new Set([...aAff.reasons, ...mAff.reasons])].slice(0, 3),
        });
      }
    }
  }

  // Check Jupiter & Saturn Double Transit activation at the midpoint of each top window
  const enriched = candidates.map((w) => {
    const midMs = Math.max(nowMs, (w.startMs + w.endMs) / 2);
    const midDate = new Date(midMs);
    const tChart = computeSiderealChart({
      year: midDate.getUTCFullYear(),
      month: midDate.getUTCMonth() + 1,
      day: midDate.getUTCDate(),
      hour: 12,
      minute: 0,
      second: 0,
      tzOffset: 0,
      lat: kundli.meta.lat,
      lon: kundli.meta.lon,
      ayanamsha: kundli.meta.ayanamshaSystem,
      nodeType: kundli.meta.nodeType,
    });
    const jupRashi = longitudeDetails(tChart.planets.find((p) => p.id === 'Jupiter').siderealLon).rashiNum;
    const satRashi = longitudeDetails(tChart.planets.find((p) => p.id === 'Saturn').siderealLon).rashiNum;

    const jAct = transitActivatesHouse(jupRashi, lagnaNum, 'Jupiter', domain.primaryHouse);
    const sAct = transitActivatesHouse(satRashi, lagnaNum, 'Saturn', domain.primaryHouse);
    const doubleTransit = jAct.activates && sAct.activates;

    let bonus = 0;
    let transitTag = `Guru in ${RASHIS[jupRashi - 1].sa}`;
    if (doubleTransit) {
      bonus = 18;
      transitTag = `Double Transit (Guru + Shani activate H${domain.primaryHouse})`;
    } else if (jAct.activates) {
      bonus = 10;
      transitTag = `Guru blesses H${domain.primaryHouse} from ${RASHIS[jupRashi - 1].sa}`;
    } else if (sAct.activates) {
      bonus = 5;
      transitTag = `Shani activates H${domain.primaryHouse} from ${RASHIS[satRashi - 1].sa}`;
    }

    return {
      ...w,
      totalScore: Math.round(w.score + bonus),
      doubleTransit,
      transitTag,
    };
  });

  enriched.sort((a, b) => b.totalScore - a.totalScore);
  return enriched.slice(0, 3);
}

/**
 * Generate a complete, personalized Jyotish answer & prediction for any user question.
 */
export function answerAstroQuestion(questionText, kundli, analysis, referenceDate = new Date()) {
  const parsed = parseQuestion(questionText, referenceDate);
  const { domain, secondaryDomain, targetYear } = parsed;

  const lagnaNum = kundli.ascendant.rashiNum;
  const byId = Object.fromEntries(kundli.planets.map((p) => [p.id, p]));
  const profilesById = Object.fromEntries(analysis.planetaryProfiles.map((p) => [p.id, p]));
  const lordOf = (h) => RASHIS[((lagnaNum - 1 + h - 1) % 12)].lord;

  const hPrimary = domain.primaryHouse;
  const hPrimaryMeta = HOUSE_INFO[hPrimary - 1];
  const primarySign = RASHIS[(lagnaNum - 1 + hPrimary - 1) % 12];
  const primaryLordId = lordOf(hPrimary);
  const primaryLord = byId[primaryLordId];
  const primaryLordProf = profilesById[primaryLordId];
  const primarySav = analysis.ashtakavarga.savByHouse[hPrimary - 1];
  const primaryOcc = kundli.planets.filter((p) => p.house === hPrimary);
  const primaryAspects = analysis.aspects.aspectsOnHouse[hPrimary];

  const mainKarakaId = domain.karakas[0];
  const mainKaraka = byId[mainKarakaId];
  const mainKarakaProf = profilesById[mainKarakaId];

  // 1. Natal Promise Score (0..100)
  let natalScore = 50;
  natalScore += Math.round((primaryLordProf.score - 52) * 0.42);
  natalScore += Math.round((mainKarakaProf.score - 52) * 0.25);

  if ([1, 2, 4, 5, 7, 9, 10, 11].includes(primaryLord.house)) natalScore += 8;
  else if ([6, 8, 12].includes(primaryLord.house) && ![6, 8, 12].includes(hPrimary)) natalScore -= 9;

  if (primarySav.bindus >= 31) natalScore += 10;
  else if (primarySav.bindus >= 28) natalScore += 4;
  else if (primarySav.bindus <= 24) natalScore -= 9;

  if (primaryAspects.includes('Jupiter')) natalScore += 8;
  if (primaryOcc.some((p) => ['Jupiter', 'Venus', 'Mercury'].includes(p.id))) natalScore += 6;
  if (primaryOcc.some((p) => ['Saturn', 'Rahu', 'Ketu'].includes(p.id)) && ![6, 10, 11, 12].includes(hPrimary)) {
    natalScore -= 5;
  }
  natalScore = Math.max(24, Math.min(95, Math.round(natalScore)));

  // 2. Live Prashna (Horary) Chart
  const prashna = castPrashnaMoment(kundli, domain, referenceDate);

  // 3. Timing Windows (Upcoming Antardashas + Double Transit)
  const timingWindows = findTimingWindows(kundli, analysis, domain, targetYear, referenceDate);

  // 4. Target-Year Specific Transit Check (if user asked about a specific year like 2027)
  let targetYearForecast = null;
  if (targetYear) {
    const existing = analysis.futureForecast.yearlyTimeline.find((y) => y.year === targetYear);
    if (existing) {
      targetYearForecast = existing;
    } else {
      // Compute custom mid-year transit for any year requested outside the 5-year default
      const raw = computeSiderealChart({
        year: targetYear,
        month: 6,
        day: 15,
        hour: 12,
        minute: 0,
        second: 0,
        tzOffset: 0,
        lat: kundli.meta.lat,
        lon: kundli.meta.lon,
        ayanamsha: kundli.meta.ayanamshaSystem,
        nodeType: kundli.meta.nodeType,
      });
      const jR = longitudeDetails(raw.planets.find((p) => p.id === 'Jupiter').siderealLon).rashi;
      const sR = longitudeDetails(raw.planets.find((p) => p.id === 'Saturn').siderealLon).rashi;
      targetYearForecast = {
        year: targetYear,
        custom: true,
        jupiterRashi: jR.sa,
        saturnRashi: sR.sa,
      };
    }
  }

  // 5. Combined Verdict
  const combinedScore = Math.round(
    natalScore * 0.62 +
      prashna.score * 0.2 +
      (timingWindows[0] ? Math.min(95, Math.max(35, timingWindows[0].totalScore + 25)) : 55) * 0.18
  );

  const verdict =
    combinedScore >= 72
      ? { label: 'Strongly Favorable', code: 'auspicious' }
      : combinedScore >= 58
      ? { label: 'Favorable with Steady Effort', code: 'auspicious' }
      : combinedScore >= 46
      ? { label: 'Gradual / Mixed — Timing Matters', code: 'mitigated' }
      : { label: 'Challenging — Requires Patience & Strategy', code: 'present' };

  // 6. Compose Specific, Non-Generic Classical Answer
  const activeMaha = kundli.dasha.currentMaha;
  const activeAntar = kundli.dasha.currentAntar;
  const topWin = timingWindows[0];

  const pieces = [];

  // Opening direct verdict sentence tailored to domain + natal house
  pieces.push(
    `For ${domain.label.toLowerCase()}, your chart shows a ${verdict.label.toLowerCase()} foundation (Natal Promise ${natalScore}/100). ` +
      `House ${hPrimary} (${hPrimaryMeta.sa}, ${primarySign.sa}) holds ${primarySav.bindus} Sarvashtakavarga Bindus (${primarySav.rating}), and its lord ${primaryLordId} sits in House ${primaryLord.house} (${primaryLord.rashi.sa}, ${primaryLord.dignity.short}, ${primaryLordProf.baladi.name}).`
  );

  // Domain-specific classical insights from BPHS & Brihat Jataka
  if (domain.id === 'career') {
    const karmajivaLord = primaryLord.navamshaRashi.lord;
    pieces.push(
      `Under Varahamihira's Karmajiva rule (Brihat Jataka Ch. 10), your 10th lord ${primaryLordId} in ${primaryLord.navamshaRashi.sa} Navamsha (ruled by ${karmajivaLord}) alongside Dasamsha (D-10) Lagna ${kundli.charts.d10.lagnaRashi.sa} indicates strongest upward mobility when you lean into ${karmajivaLord}-aligned authority and specialized skill.`
    );
  } else if (domain.id === 'marriage') {
    const mangal = kundli.yogas.find((y) => y.id === 'mangal-dosha');
    const dk = analysis.charaKarakas[6];
    pieces.push(
      `Navamsha (D-9) Lagna in ${kundli.charts.d9.lagnaRashi.sa}, Darakaraka ${dk.planet.id} (House ${dk.planet.house}), and Venus in ${byId.Venus.rashi.sa} (${byId.Venus.dignity.short}) govern marital harmony. ${mangal ? `Mangal Dosha status: ${mangal.statusLabel}.` : ''}`
    );
  } else if (domain.id === 'wealth') {
    const h11Sav = analysis.ashtakavarga.savByHouse[10].bindus;
    const h12Sav = analysis.ashtakavarga.savByHouse[11].bindus;
    pieces.push(
      `In Brihat Jataka Ashtakavarga financial balance, your 11th house of gains (${h11Sav} Bindus) vs 12th house of outflow (${h12Sav} Bindus) ${h11Sav >= h12Sav ? 'favors net wealth accumulation' : 'advises disciplined budgeting and long-term compounding'}, supported by Dhana Karaka Jupiter in House ${byId.Jupiter.house} (${byId.Jupiter.rashi.sa}).`
    );
  } else if (domain.id === 'foreign') {
    const movableCount = [kundli.ascendant.rashi, byId.Moon.rashi, primaryLord.rashi].filter(
      (r) => r.modality === 'Movable'
    ).length;
    pieces.push(
      `With 12th lord ${primaryLordId} in House ${primaryLord.house} and Rahu in House ${byId.Rahu.house} (${byId.Rahu.rashi.sa}), ${movableCount >= 2 || [9, 12].includes(byId.Rahu.house) || [9, 12].includes(primaryLord.house) ? 'strong overseas/relocation indicators are present' : 'international opportunities arise primarily during 9th/12th-lord or Rahu sub-periods'}.`
    );
  } else if (domain.id === 'health') {
    const sadeSati = kundli.yogas.find((y) => y.id === 'sade-sati');
    pieces.push(
      `Lagna Lord ${primaryLordId} (Strength ${primaryLordProf.score}/100) anchors constitutional resilience, while Moon in ${byId.Moon.rashi.sa} (${byId.Moon.nakshatra.name}) reflects nervous/emotional balance. ${sadeSati ? `Current Shani transit: ${sadeSati.statusLabel}.` : ''}`
    );
  } else if (secondaryDomain) {
    pieces.push(
      `Your question also connects with ${secondaryDomain.label} (House ${secondaryDomain.primaryHouse}, ruled by ${lordOf(secondaryDomain.primaryHouse)} in House ${byId[lordOf(secondaryDomain.primaryHouse)].house}).`
    );
  }

  // Timing & Target-Year synthesis
  if (targetYear && targetYearForecast) {
    if (targetYearForecast.custom) {
      pieces.push(
        `Looking at ${targetYear}, sidereal Jupiter transits ${targetYearForecast.jupiterRashi} and Saturn transits ${targetYearForecast.saturnRashi}.`
      );
    } else {
      pieces.push(
        `Specifically for ${targetYear}, your overall favorability index is ${targetYearForecast.score}/100 (${targetYearForecast.outlook.label}) with Guru in ${targetYearForecast.jupiter.rashi.sa} (${targetYearForecast.jupiter.fromMoon}th from Moon) and Shani in ${targetYearForecast.saturn.rashi.sa}.`
      );
    }
  }

  if (topWin) {
    pieces.push(
      `Peak timing window ahead: ${topWin.mahaLord}–${topWin.antarLord} (${topWin.startLabel} to ${topWin.endLabel}), driven by ${topWin.reasons.length ? topWin.reasons.join(' & ') : 'Dasha activation'} with ${topWin.transitTag}.`
    );
  } else if (activeMaha) {
    pieces.push(
      `Currently running ${activeMaha.lord}${activeAntar ? `–${activeAntar.lord}` : ''} Dasha; focus on steady execution aligned with House ${hPrimary}.`
    );
  }

  // Classical guidance
  const guidance = buildClassicalGuidance(domain, primaryLordProf, mainKarakaProf, primaryAspects, prashna);

  return {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    question: parsed.raw,
    askedAt: referenceDate.toISOString(),
    askedAtLabel: `${formatShortDate(referenceDate.getTime())} · ${String(referenceDate.getHours()).padStart(2, '0')}:${String(referenceDate.getMinutes()).padStart(2, '0')}`,
    domain,
    targetYear,
    verdict,
    combinedScore,
    natalScore,
    answer: pieces.join(' '),
    evidence: [
      {
        label: `Primary House (H${hPrimary} · ${hPrimaryMeta.sa})`,
        value: `${primarySign.sa} · ${primarySav.bindus} SAV Bindus (${primarySav.rating})${primaryOcc.length ? ` · Occupants: ${primaryOcc.map((p) => p.id).join(', ')}` : ''}`,
      },
      {
        label: `House ${hPrimary} Lord (${primaryLordId})`,
        value: `House ${primaryLord.house} (${primaryLord.rashi.sa}) · ${primaryLord.dignity.short} · ${primaryLordProf.baladi.name} · Strength ${primaryLordProf.score}/100`,
      },
      {
        label: `Natural Karaka (${mainKarakaId})`,
        value: `House ${mainKaraka.house} (${mainKaraka.rashi.sa}) · ${mainKaraka.dignity.short} · Strength ${mainKarakaProf.score}/100`,
      },
      {
        label: `Graha Drishti on H${hPrimary}`,
        value: primaryAspects.length ? `Full aspects from ${primaryAspects.join(', ')}` : 'Unaspected (operates cleanly through its sign lord)',
      },
      {
        label: 'Live Prashna Moment (Horary)',
        value: `${prashna.ascRashi.sa} Lagna (Lord ${prashna.lagnaLordId} in H${prashna.lagnaLordHouse}) · Moon in ${prashna.moonRashi.sa} (${prashna.moonNakshatra}) · ${prashna.signal}`,
      },
    ],
    timingWindows,
    guidance,
    source: domain.source,
  };
}

function buildClassicalGuidance(domain, lordProf, karakaProf, aspectsOnHouse, prashna) {
  const tips = [];
  if (lordProf.score < 50 || lordProf.baladi.factor <= 0.25) {
    tips.push(
      `Because your ${domain.primaryHouse}th lord ${lordProf.id} operates with subdued natal strength (${lordProf.baladi.name}), avoid impulsive leaps and build progress through structured preparation.`
    );
  } else {
    tips.push(
      `Your ${domain.primaryHouse}th lord ${lordProf.id} is well-positioned (${lordProf.score}/100) — proactive initiative during its highlighted Antardasha windows will yield disproportionate returns.`
    );
  }

  if (aspectsOnHouse.includes('Saturn') && !aspectsOnHouse.includes('Jupiter')) {
    tips.push(
      `Saturn's full aspect on House ${domain.primaryHouse} does not deny results, but asks for persistence, documentation, and patience before breakthroughs crystallize.`
    );
  } else if (aspectsOnHouse.includes('Jupiter')) {
    tips.push(
      `Jupiter's protective full aspect on House ${domain.primaryHouse} provides ethical guidance, mentorship, and grace even through temporary detours.`
    );
  }

  if (prashna.jupBlessesPrashna) {
    tips.push(
      `In the live Prashna chart cast for this question, Jupiter blesses the horary Lagna/significator — a classical sign of clarity and constructive resolution.`
    );
  } else if (karakaProf.planet.isCombust) {
    tips.push(
      `Natural significator ${karakaProf.id} is combust (Asta) in the natal chart; seek grounded second opinions before finalizing irreversible decisions.`
    );
  }

  return tips.join(' ');
}
