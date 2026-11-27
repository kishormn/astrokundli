/**
 * Classical Vedic Birth Chart Analysis & Future Prediction Engine.
 *
 * Grounded directly in two foundational treatises:
 * 1. Brihat Parashara Hora Shastra (BPHS, Vol. I — R. Santhanam):
 *    - Ch. 24: Bhava Lord placements across the 12 houses
 *    - Ch. 26: Planetary Aspects (Graha Drishti — full 7th + Mars 4/8, Jupiter 5/9, Saturn 3/10)
 *    - Ch. 27: Directional Strength (Dig Bala) & planetary strength grading
 *    - Ch. 29: Arudha Lagna (AL) with classical 1st/7th house exception
 *    - Ch. 32: Chara Karakas (Atmakaraka, Amatyakaraka, Darakaraka)
 *    - Ch. 34: Functional Benefics, Malefics, Yogakarakas & Marakas by Ascendant
 *    - Ch. 39–41: Raja Yogas, Dhana Yogas, Vipareeta Raja Yoga, Parivartana Yoga
 *    - Ch. 45: Baladi Avasthas (odd/even sign reversal) & Jagradadi Avasthas
 * 2. Brihat Jataka of Varahamihira (N. Chidambaram Iyer, 1885):
 *    - Ch. 9: Exact 337-Bindu Sarvashtakavarga & Bhinnashtakavarga
 *    - Ch. 10: Karmajiva (Career & Livelihood via 10th house & Navamsha lord of 10th lord)
 *    - Gochara (Planetary Transits from Natal Moon weighted by Ashtakavarga Bindus)
 */

import { computeSiderealChart } from './ephemeris.js';
import { RASHIS, HOUSE_INFO, longitudeDetails, formatShortDate } from './jyotish.js';

/**
 * BPHS Ch. 34 (verses 19–44): Functional Nature of Planets by Ascendant (Rashi 1..12).
 */
export const BPHS_LAGNA_ROLES = {
  1: { yogakarakas: [], benefics: ['Sun', 'Jupiter', 'Mars'], malefics: ['Saturn', 'Mercury', 'Venus'], marakas: ['Venus', 'Saturn'], neutral: ['Moon'] },
  2: { yogakarakas: ['Saturn'], benefics: ['Saturn', 'Sun', 'Mercury'], malefics: ['Jupiter', 'Moon', 'Venus'], marakas: ['Mars', 'Jupiter'], neutral: [] },
  3: { yogakarakas: [], benefics: ['Venus', 'Mercury', 'Saturn'], malefics: ['Mars', 'Jupiter', 'Sun'], marakas: ['Moon'], neutral: [] },
  4: { yogakarakas: ['Mars'], benefics: ['Mars', 'Jupiter', 'Moon'], malefics: ['Venus', 'Mercury'], marakas: ['Saturn', 'Sun'], neutral: [] },
  5: { yogakarakas: ['Mars'], benefics: ['Mars', 'Jupiter', 'Sun'], malefics: ['Mercury', 'Venus', 'Saturn'], marakas: ['Saturn', 'Moon'], neutral: [] },
  6: { yogakarakas: [], benefics: ['Mercury', 'Venus'], malefics: ['Mars', 'Jupiter', 'Moon'], marakas: ['Venus', 'Mars'], neutral: ['Sun', 'Saturn'] },
  7: { yogakarakas: ['Saturn'], benefics: ['Saturn', 'Mercury', 'Moon'], malefics: ['Jupiter', 'Sun', 'Mars'], marakas: ['Mars', 'Jupiter'], neutral: ['Venus'] },
  8: { yogakarakas: [], benefics: ['Jupiter', 'Moon', 'Sun'], malefics: ['Venus', 'Mercury', 'Saturn'], marakas: ['Venus', 'Mercury'], neutral: ['Mars'] },
  9: { yogakarakas: [], benefics: ['Mars', 'Sun', 'Mercury', 'Jupiter'], malefics: ['Venus'], marakas: ['Saturn', 'Venus'], neutral: ['Moon'] },
  10: { yogakarakas: ['Venus'], benefics: ['Venus', 'Mercury', 'Saturn'], malefics: ['Mars', 'Jupiter', 'Moon'], marakas: ['Mars', 'Jupiter'], neutral: ['Sun'] },
  11: { yogakarakas: ['Venus'], benefics: ['Venus', 'Saturn'], malefics: ['Jupiter', 'Moon', 'Mars'], marakas: ['Jupiter', 'Sun'], neutral: ['Mercury'] },
  12: { yogakarakas: [], benefics: ['Mars', 'Moon', 'Jupiter'], malefics: ['Saturn', 'Venus', 'Sun', 'Mercury'], marakas: ['Saturn', 'Mercury'], neutral: [] },
};

/**
 * Brihat Jataka Ch. 9 / BPHS: Classical Bhinnashtakavarga Bindu tables (Total = 337 Bindus).
 * Numbers represent 1-indexed houses counted from each reference planet/Lagna.
 */
const ASHTAKAVARGA_RULES = {
  Sun: {
    Sun: [1, 2, 4, 7, 8, 9, 10, 11],
    Moon: [3, 6, 10, 11],
    Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [3, 5, 6, 9, 10, 11, 12],
    Jupiter: [5, 6, 9, 11],
    Venus: [6, 7, 12],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11],
    Ascendant: [3, 4, 6, 10, 11, 12],
  },
  Moon: {
    Sun: [3, 6, 7, 8, 10, 11],
    Moon: [1, 3, 6, 7, 10, 11],
    Mars: [2, 3, 5, 6, 9, 10, 11],
    Mercury: [1, 3, 4, 5, 7, 8, 10, 11],
    Jupiter: [1, 4, 7, 8, 10, 11, 12],
    Venus: [3, 4, 5, 7, 9, 10, 11],
    Saturn: [3, 5, 6, 11],
    Ascendant: [3, 6, 10, 11],
  },
  Mars: {
    Sun: [3, 5, 6, 10, 11],
    Moon: [3, 6, 11],
    Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [3, 5, 6, 11],
    Jupiter: [6, 10, 11, 12],
    Venus: [6, 8, 11, 12],
    Saturn: [1, 4, 7, 8, 9, 10, 11],
    Ascendant: [1, 3, 6, 10, 11],
  },
  Mercury: {
    Sun: [5, 6, 9, 11, 12],
    Moon: [2, 4, 6, 8, 10, 11],
    Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [1, 3, 5, 6, 9, 10, 11, 12],
    Jupiter: [6, 8, 11, 12],
    Venus: [1, 2, 3, 4, 5, 8, 9, 11],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11],
    Ascendant: [1, 2, 4, 6, 8, 10, 11],
  },
  Jupiter: {
    Sun: [1, 2, 3, 4, 7, 8, 9, 10, 11],
    Moon: [2, 5, 7, 9, 11],
    Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [1, 2, 4, 5, 6, 9, 10, 11],
    Jupiter: [1, 2, 3, 4, 7, 8, 10, 11],
    Venus: [2, 5, 6, 9, 10, 11],
    Saturn: [3, 5, 6, 12],
    Ascendant: [1, 2, 4, 5, 6, 7, 9, 10, 11],
  },
  Venus: {
    Sun: [8, 11, 12],
    Moon: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    Mars: [3, 5, 6, 9, 11, 12],
    Mercury: [3, 5, 6, 9, 11],
    Jupiter: [5, 8, 9, 10, 11],
    Venus: [1, 2, 3, 4, 5, 8, 9, 10, 11],
    Saturn: [3, 4, 5, 8, 9, 10, 11],
    Ascendant: [1, 2, 3, 4, 5, 8, 9, 11],
  },
  Saturn: {
    Sun: [1, 2, 4, 7, 8, 10, 11],
    Moon: [3, 6, 11],
    Mars: [3, 5, 6, 10, 11, 12],
    Mercury: [6, 8, 9, 10, 11, 12],
    Jupiter: [5, 6, 11, 12],
    Venus: [6, 11, 12],
    Saturn: [3, 5, 6, 11],
    Ascendant: [1, 3, 4, 6, 10, 11],
  },
};

// Brihat Jataka Ch. 10 (Karmajiva): Livelihood significations by planet (Navamsha lord of 10th lord)
const KARMAJIVA_DOMAINS = {
  Sun: 'leadership, administration, public institutions, medicine/healthcare, architecture, executive governance, or heritage ventures',
  Moon: 'hospitality, public-facing services, maritime/travel, food & nutrition, creative media, counseling, or fluid commerce',
  Mars: 'engineering, technical systems, real estate/land, defense/security, precision surgery, manufacturing, or high-energy entrepreneurship',
  Mercury: 'software & analytics, mathematics, writing, publishing, finance/accounting, trade, communications, or advisory consulting',
  Jupiter: 'education, law, strategy, wealth advisory, research, spiritual/philosophical counsel, or institutional mentorship',
  Venus: 'design, aesthetics, luxury goods, arts & entertainment, diplomacy, textiles/jewels, or client-centered creative enterprise',
  Saturn: 'infrastructure, operations, industrial systems, agriculture/resources, long-term research, law/compliance, or structured public service',
};

// BPHS Ch. 27: Directional Strength (Dig Bala) peak house per planet
const DIG_BALA_PEAK = {
  Jupiter: 1,
  Mercury: 1,
  Moon: 4,
  Venus: 4,
  Saturn: 7,
  Sun: 10,
  Mars: 10,
};

// BPHS Ch. 32: Soul path themes by Atmakaraka
const ATMAKARAKA_THEMES = {
  Sun: 'cultivating authentic leadership, humility, and selfless confidence without ego attachment',
  Moon: 'developing emotional equanimity, empathy, nurturing care, and inner steadiness',
  Mars: 'channeling courage, willpower, and righteous protection while mastering impatience',
  Mercury: 'refining truthful speech, discrimination, scholarship, and ethical communication',
  Jupiter: 'upholding dharma, wisdom, generosity, mentorship, and respect for teachers',
  Venus: 'honoring harmony, devotion, artistic refinement, and purity in relationships',
  Saturn: 'embracing patient endurance, service, fairness, and compassionate responsibility',
};

function houseDist(fromRashi, toRashi) {
  return ((toRashi - fromRashi + 12) % 12) + 1;
}

/**
 * BPHS Ch. 45 (v. 3–6): Compute Baladi & Jagradadi Avasthas for a planet.
 */
export function computeAvasthas(planet) {
  const isOddSign = planet.rashiNum % 2 === 1;
  const band = Math.min(4, Math.floor(planet.degInSign / 6)); // 0..4
  const oddSeq = [
    { name: 'Bala (Infant)', factor: 0.25, desc: 'Quarter strength — budding expression' },
    { name: 'Kumara (Adolescent)', factor: 0.5, desc: 'Half strength — growing vitality' },
    { name: 'Yuva (Youthful)', factor: 1.0, desc: 'Full strength — peak delivery' },
    { name: 'Vriddha (Advanced)', factor: 0.15, desc: 'Subtle/mature — subdued outward delivery' },
    { name: 'Mrita (Dormant)', factor: 0.05, desc: 'Minimal outward expression unless boosted by aspects' },
  ];
  const baladi = isOddSign ? oddSeq[band] : oddSeq[4 - band];

  let jagradadi;
  if (['exalted', 'moolatrikona', 'own'].includes(planet.dignity.code)) {
    jagradadi = { name: 'Jagrat (Awake)', factor: 1.0 };
  } else if (['friend', 'neutral'].includes(planet.dignity.code)) {
    jagradadi = { name: 'Swapna (Dreaming)', factor: 0.6 };
  } else {
    jagradadi = { name: 'Sushupta (Sleeping)', factor: 0.25 };
  }

  return { baladi, jagradadi };
}

/**
 * BPHS Ch. 26: Full Planetary Aspects (Graha Drishti) cast by each planet onto house numbers (1..12).
 */
export function computePlanetaryAspects(planets) {
  const aspectsByPlanet = {};
  const aspectsOnHouse = {};
  for (let h = 1; h <= 12; h++) aspectsOnHouse[h] = [];

  for (const p of planets) {
    const offsets = [7];
    if (p.id === 'Mars') offsets.push(4, 8);
    else if (p.id === 'Jupiter') offsets.push(5, 9);
    else if (p.id === 'Saturn') offsets.push(3, 10);
    else if (p.id === 'Rahu' || p.id === 'Ketu') offsets.push(5, 9);

    const targets = offsets.map((off) => ((p.house - 1 + (off - 1)) % 12) + 1);
    aspectsByPlanet[p.id] = targets;
    for (const h of targets) {
      aspectsOnHouse[h].push(p.id);
    }
  }

  return { aspectsByPlanet, aspectsOnHouse };
}

/**
 * Brihat Jataka Ch. 9: Compute exact 337-Bindu Bhinnashtakavarga (BAV) and Sarvashtakavarga (SAV).
 */
export function computeAshtakavarga(kundli) {
  const refRashis = { Ascendant: kundli.ascendant.rashiNum };
  for (const p of kundli.planets) {
    if (ASHTAKAVARGA_RULES[p.id]) refRashis[p.id] = p.rashiNum;
  }

  const bav = {};
  const savByRashi = Array(12).fill(0);

  for (const [planetId, table] of Object.entries(ASHTAKAVARGA_RULES)) {
    const scores = Array(12).fill(0);
    for (const [refId, houses] of Object.entries(table)) {
      const refRashi = refRashis[refId];
      for (const hOffset of houses) {
        const targetRashiIdx = (refRashi - 1 + (hOffset - 1)) % 12;
        scores[targetRashiIdx] += 1;
        savByRashi[targetRashiIdx] += 1;
      }
    }
    bav[planetId] = scores;
  }

  const lagnaIdx = kundli.ascendant.rashiNum - 1;
  const savByHouse = [];
  for (let h = 1; h <= 12; h++) {
    const rIdx = (lagnaIdx + h - 1) % 12;
    savByHouse.push({
      house: h,
      rashiNum: rIdx + 1,
      rashi: RASHIS[rIdx],
      bindus: savByRashi[rIdx],
      rating:
        savByRashi[rIdx] >= 31
          ? 'Strong'
          : savByRashi[rIdx] >= 28
          ? 'Favorable'
          : savByRashi[rIdx] >= 25
          ? 'Moderate'
          : 'Sensitive',
    });
  }

  const totalBindus = savByRashi.reduce((a, b) => a + b, 0);
  return { bav, savByRashi, savByHouse, totalBindus };
}

/**
 * BPHS Ch. 27: Six-Fold Planetary Strength (Shadbala) in Virupas (Shashtiamsas) and Rupas (Virupas / 60).
 * Computes Sthana, Dig, Kala, Cheshta, Naisargika, and Drik Bala for all 7 visible Grahas.
 */
export function computeShadbala(kundli, aspects) {
  const sevenIds = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const byId = Object.fromEntries(kundli.planets.map((p) => [p.id, p]));
  const sun = byId.Sun;
  const moon = byId.Moon;

  // BPHS Ch. 27 exact exaltation deep-point longitudes (sidereal degrees)
  const exaltPoints = {
    Sun: 10,      // 10° Aries
    Moon: 33,     // 3° Taurus
    Mars: 298,    // 28° Capricorn
    Mercury: 165, // 15° Virgo
    Jupiter: 95,  // 5° Cancer
    Venus: 357,   // 27° Pisces
    Saturn: 200,  // 20° Libra
  };

  // BPHS Ch. 27 exact Naisargika Bala (Natural Strength in Virupas)
  const naisargika = {
    Sun: 60.0,
    Moon: 51.43,
    Venus: 42.86,
    Jupiter: 34.29,
    Mercury: 25.71,
    Mars: 17.14,
    Saturn: 8.57,
  };

  // BPHS Ch. 27 Minimum Required Shadbala in Rupas
  const minRequiredRupas = {
    Sun: 6.5,
    Moon: 6.0,
    Mars: 5.0,
    Mercury: 7.0,
    Jupiter: 6.5,
    Venus: 5.5,
    Saturn: 5.0,
  };

  // Moon-Sun elongation for Paksha Bala (0..180°)
  let moonSunDiff = ((moon.siderealLon - sun.siderealLon) % 360 + 360) % 360;
  if (moonSunDiff > 180) moonSunDiff = 360 - moonSunDiff;
  const pakshaBenefic = (moonSunDiff / 180) * 60; // Full Moon = 60, New Moon = 0
  const pakshaMalefic = 60 - pakshaBenefic;       // New Moon = 60 for malefics

  // Approximate local solar hour for Nathonnata (day/night strength)
  const localHour = (kundli.meta.hour || 12) + (kundli.meta.minute || 0) / 60;
  const distFromNoon = Math.min(Math.abs(localHour - 12), 24 - Math.abs(localHour - 12));
  const dayFactor = (12 - distFromNoon) / 12; // 1 at noon, 0 at midnight

  const rows = sevenIds.map((id) => {
    const p = byId[id];

    // 1. Sthana Bala (Uchcha Bala + Saptavargaja/Dignity + Kendradi Bala + Ojayugma)
    let debilLon = (exaltPoints[id] + 180) % 360;
    let arcFromDebil = Math.abs(p.siderealLon - debilLon);
    if (arcFromDebil > 180) arcFromDebil = 360 - arcFromDebil;
    const uchchaBala = (arcFromDebil / 180) * 60; // 0..60 Virupas

    const digMap = {
      exalted: 90,
      moolatrikona: 84,
      own: 78,
      friend: 58,
      neutral: 44,
      enemy: 28,
      debilitated: 18,
    };
    const vargaBala = (digMap[p.dignity.code] ?? 44) + (p.rashiNum === p.navamshaNum ? 24 : 0);
    const kendradi = [1, 4, 7, 10].includes(p.house) ? 60 : [2, 5, 8, 11].includes(p.house) ? 30 : 15;
    const sthana = uchchaBala + vargaBala + kendradi;

    // 2. Dig Bala (0..60 Virupas)
    const dig = (computeDigBalaPct(id, p.house) / 100) * 60;

    // 3. Kala Bala (Paksha + Nathonnata + Tribhaga baseline)
    const isNatBenefic = ['Jupiter', 'Venus', 'Mercury', 'Moon'].includes(id);
    const paksha = id === 'Moon' ? pakshaBenefic * 1.4 : isNatBenefic ? pakshaBenefic : pakshaMalefic;
    let nathonnata = 30;
    if (['Sun', 'Jupiter', 'Venus'].includes(id)) nathonnata = dayFactor * 60;
    else if (['Moon', 'Mars', 'Saturn'].includes(id)) nathonnata = (1 - dayFactor) * 60;
    else nathonnata = 60; // Mercury strong both day and night
    const kala = paksha + nathonnata + 24;

    // 4. Cheshta / Ayana Bala (Motional + Declination)
    let cheshta = 30;
    if (id === 'Sun' || id === 'Moon') {
      // Ayana / Uttarayana-style solar/lunar seasonal strength
      const trop = p.tropicalLon ?? p.siderealLon;
      cheshta = 30 + 25 * Math.sin(((trop + 90) * Math.PI) / 180);
    } else if (p.isRetrograde) {
      cheshta = 56; // High Cheshta Bala in Vakri state (BPHS Ch. 27)
    } else if (p.isCombust) {
      cheshta = 14;
    } else {
      cheshta = 32;
    }

    // 5. Naisargika Bala (fixed BPHS table)
    const naisargikaVal = naisargika[id];

    // 6. Drik Bala (Aspectual strength from aspects falling on planet's house)
    const incoming = aspects.aspectsOnHouse[p.house] || [];
    let drik = 0;
    for (const aspId of incoming) {
      if (aspId === id) continue;
      if (aspId === 'Jupiter') drik += 18;
      else if (aspId === 'Venus') drik += 12;
      else if (aspId === 'Mercury' || aspId === 'Moon') drik += 8;
      else if (aspId === 'Saturn') drik -= 12;
      else if (aspId === 'Mars') drik -= 10;
      else if (aspId === 'Sun') drik -= 4;
    }
    drik = Math.max(-30, Math.min(45, drik));

    const totalVirupas = Math.max(120, sthana + dig + kala + cheshta + naisargikaVal + drik);
    const totalRupas = totalVirupas / 60;
    const required = minRequiredRupas[id];
    const ratio = totalRupas / required;

    return {
      id,
      planet: p,
      sthana: Number(sthana.toFixed(1)),
      dig: Number(dig.toFixed(1)),
      kala: Number(kala.toFixed(1)),
      cheshta: Number(cheshta.toFixed(1)),
      naisargika: naisargikaVal,
      drik: Number(drik.toFixed(1)),
      totalVirupas: Number(totalVirupas.toFixed(1)),
      totalRupas: Number(totalRupas.toFixed(2)),
      requiredRupas: required,
      ratio: Number(ratio.toFixed(2)),
      pctOfRequired: Math.round(ratio * 100),
      meetsRequirement: totalRupas >= required,
    };
  });

  // Rank planets by ratio (1 = strongest)
  const sortedByRatio = [...rows].sort((a, b) => b.ratio - a.ratio);
  sortedByRatio.forEach((item, idx) => {
    item.rank = idx + 1;
  });

  return {
    planets: rows,
    strongest: sortedByRatio[0],
    weakest: sortedByRatio[sortedByRatio.length - 1],
  };
}

/**
 * BPHS Ch. 32: Compute 7 Chara Karakas (ordered by descending degrees inside sign among Sun..Saturn).
 */
export function computeCharaKarakas(planets) {
  const seven = planets.filter((p) =>
    ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].includes(p.id)
  );
  const sorted = [...seven].sort((a, b) => b.degInSign - a.degInSign);
  const labels = [
    { code: 'AK', title: 'Atmakaraka (Soul)' },
    { code: 'AmK', title: 'Amatyakaraka (Career & Mind)' },
    { code: 'BK', title: 'Bhratrukaraka (Courage & Guru)' },
    { code: 'MK', title: 'Matrukaraka (Home & Mother)' },
    { code: 'PK', title: 'Putrakaraka (Intellect & Legacy)' },
    { code: 'GK', title: 'Gnatikaraka (Challenges & Service)' },
    { code: 'DK', title: 'Darakaraka (Spouse & Partners)' },
  ];
  return sorted.map((p, idx) => ({
    ...labels[idx],
    planet: p,
  }));
}

/**
 * BPHS Ch. 29: Compute Arudha Lagna (AL) with Parashara's classical 1st/7th house exception.
 */
export function computeArudhaLagna(kundli) {
  const lagnaRashi = kundli.ascendant.rashiNum;
  const lagnaLordId = RASHIS[lagnaRashi - 1].lord;
  const lagnaLord = kundli.planets.find((p) => p.id === lagnaLordId);
  const steps = lagnaLord.house - 1; // 0..11
  let alHouse = ((lagnaLord.house - 1 + steps) % 12) + 1;
  // BPHS Ch. 29 exception: if AL lands in 1st or 7th from Lagna, shift 10 houses forward
  if (alHouse === 1 || alHouse === 7) {
    alHouse = ((alHouse - 1 + 9) % 12) + 1;
  }
  const alRashiNum = ((lagnaRashi - 1 + (alHouse - 1)) % 12) + 1;
  return {
    house: alHouse,
    rashiNum: alRashiNum,
    rashi: RASHIS[alRashiNum - 1],
    lagnaLord: lagnaLordId,
  };
}

/**
 * Determine which houses (1..12) a planet rules for a given Lagna.
 */
function housesOwnedBy(planetId, lagnaRashiNum) {
  const owned = [];
  for (let h = 1; h <= 12; h++) {
    const rNum = ((lagnaRashiNum - 1 + (h - 1)) % 12) + 1;
    if (RASHIS[rNum - 1].lord === planetId) owned.push(h);
  }
  return owned;
}

/**
 * Compute Dig Bala (Directional Strength 0..100%) per BPHS Ch. 27.
 */
function computeDigBalaPct(planetId, house) {
  const peak = DIG_BALA_PEAK[planetId];
  if (!peak) return 50;
  let diff = Math.abs(house - peak);
  if (diff > 6) diff = 12 - diff; // 0..6
  return Math.round(((6 - diff) / 6) * 100);
}

/**
 * Compute BPHS Ch. 34 / 39 / 41 Classical Raja, Dhana, Vipareeta, Parivartana & Vargottama Yogas.
 */
function detectClassicalYogas(kundli, aspects) {
  const lagnaNum = kundli.ascendant.rashiNum;
  const byId = Object.fromEntries(kundli.planets.map((p) => [p.id, p]));
  const lordOfHouse = (h) => RASHIS[((lagnaNum - 1 + h - 1) % 12)].lord;
  const specialYogas = [];

  const kendraLords = [1, 4, 7, 10].map((h) => ({ h, lord: lordOfHouse(h) }));
  const trikonaLords = [1, 5, 9].map((h) => ({ h, lord: lordOfHouse(h) }));

  const seenPairs = new Set();
  for (const k of kendraLords) {
    for (const t of trikonaLords) {
      if (k.lord === t.lord) continue;
      const pairKey = [k.lord, t.lord].sort().join('-');
      if (seenPairs.has(pairKey)) continue;

      const pk = byId[k.lord];
      const pt = byId[t.lord];
      const conjunct = pk.house === pt.house;
      const mutualAspect =
        aspects.aspectsByPlanet[k.lord].includes(pt.house) &&
        aspects.aspectsByPlanet[t.lord].includes(pk.house);
      const exchange =
        housesOwnedBy(k.lord, lagnaNum).includes(pt.house) &&
        housesOwnedBy(t.lord, lagnaNum).includes(pk.house);

      if (conjunct || mutualAspect || exchange) {
        seenPairs.add(pairKey);
        const rel = exchange
          ? 'Parivartana (mutual sign exchange)'
          : conjunct
          ? `conjunction in House ${pk.house} (${pk.rashi.sa})`
          : `mutual full aspect across Houses ${pk.house} & ${pt.house}`;
        specialYogas.push({
          name: 'Parashari Raja Yoga',
          source: 'BPHS Ch. 34 & 39',
          detail: `Kendra lord ${k.lord} (H${k.h}) and Trikona lord ${t.lord} (H${t.h}) unite via ${rel}, conferring rise in status, authority, and meaningful achievement during their Dashas.`,
        });
      }
    }
  }

  // BPHS Ch. 34 v. 17: Node Yogakaraka (Rahu/Ketu in Kendra with Trikona lord or in Trikona with Kendra lord)
  for (const nodeId of ['Rahu', 'Ketu']) {
    const node = byId[nodeId];
    const inKendra = [1, 4, 7, 10].includes(node.house);
    const inTrikona = [1, 5, 9].includes(node.house);
    if (inKendra || inTrikona) {
      const coPlanets = kundli.planets.filter((p) => p.id !== nodeId && p.house === node.house);
      const matching = coPlanets.find((p) => {
        const owned = housesOwnedBy(p.id, lagnaNum);
        return (
          (inKendra && owned.some((h) => [5, 9].includes(h))) ||
          (inTrikona && owned.some((h) => [4, 7, 10].includes(h)))
        );
      });
      if (matching) {
        specialYogas.push({
          name: `${nodeId} Raja Yogakaraka`,
          source: 'BPHS Ch. 34 v. 17',
          detail: `${nodeId} sits in House ${node.house} alongside ${matching.id}, amplifying unconventional rise and breakthroughs in ${nodeId} periods.`,
        });
      }
    }
  }

  // Dhana Yoga (BPHS Ch. 41): Connection between 2nd/11th lords and 1st/5th/9th lords
  const wealthLords = [2, 11].map((h) => ({ h, lord: lordOfHouse(h) }));
  const trineLords = [1, 5, 9].map((h) => ({ h, lord: lordOfHouse(h) }));
  const dhanaSeen = new Set();
  for (const w of wealthLords) {
    for (const tr of trineLords) {
      if (w.lord === tr.lord) continue;
      const key = [w.lord, tr.lord].sort().join('-');
      if (dhanaSeen.has(key)) continue;
      const pw = byId[w.lord];
      const pt = byId[tr.lord];
      if (pw.house === pt.house) {
        dhanaSeen.add(key);
        specialYogas.push({
          name: 'Dhana Yoga (Wealth Combination)',
          source: 'BPHS Ch. 41',
          detail: `House ${w.h} lord ${w.lord} joins House ${tr.h} lord ${tr.lord} in House ${pw.house} (${pw.rashi.sa}), supporting financial accumulation and resource growth.`,
        });
      }
    }
  }

  // Vipareeta Raja Yoga: 6th, 8th, or 12th lord placed in 6th, 8th, or 12th
  for (const h of [6, 8, 12]) {
    const lId = lordOfHouse(h);
    const pl = byId[lId];
    if ([6, 8, 12].includes(pl.house) && pl.house !== h) {
      specialYogas.push({
        name: 'Vipareeta Raja Yoga',
        source: 'BPHS Classical Rule',
        detail: `House ${h} lord ${lId} occupies House ${pl.house}, turning obstacles or competition into unexpected resilience and gains after initial effort.`,
      });
    }
  }

  // Vargottama Planets (same Rashi in D-1 and Navamsha D-9)
  const vargottama = kundli.planets.filter((p) => p.rashiNum === p.navamshaNum);
  if (vargottama.length > 0) {
    specialYogas.push({
      name: 'Vargottama Strength',
      source: 'BPHS Ch. 6–7 & Brihat Jataka',
      detail: `${vargottama.map((p) => `${p.id} (${p.rashi.sa})`).join(', ')} occupy the same sign in both Lagna (D-1) and Navamsha (D-9), granting rare consistency and durability to their significations.`,
    });
  }

  return specialYogas;
}

/**
 * Evaluate planetary strength table (BPHS Ch. 27, 34, 45) for every Graha.
 */
function buildPlanetaryProfiles(kundli) {
  const lagnaNum = kundli.ascendant.rashiNum;
  const roles = BPHS_LAGNA_ROLES[lagnaNum];
  const byId = Object.fromEntries(kundli.planets.map((p) => [p.id, p]));

  return kundli.planets.map((p) => {
    const avastha = computeAvasthas(p);
    const digBalaPct = computeDigBalaPct(p.id, p.house);
    const ownedHouses = housesOwnedBy(p.id, lagnaNum);
    const isVargottama = p.rashiNum === p.navamshaNum;

    let functionalRole = 'Neutral';
    if (roles.yogakarakas.includes(p.id)) functionalRole = 'Yogakaraka';
    else if (roles.benefics.includes(p.id)) functionalRole = 'Functional Benefic';
    else if (roles.malefics.includes(p.id)) functionalRole = 'Functional Malefic';
    else if (p.id === 'Rahu' || p.id === 'Ketu') {
      const disp = RASHIS[p.rashiNum - 1].lord;
      functionalRole = roles.benefics.includes(disp) || roles.yogakarakas.includes(disp)
        ? `Node (via Benefic ${disp})`
        : `Node (via ${disp})`;
    }

    // Classical composite strength score (0..100)
    const digScores = {
      exalted: 92,
      moolatrikona: 85,
      own: 80,
      friend: 65,
      neutral: 52,
      enemy: 36,
      debilitated: 24,
    };
    let score = digScores[p.dignity.code] ?? 52;
    score = score * 0.55 + avastha.baladi.factor * 100 * 0.25 + digBalaPct * 0.2;
    if (isVargottama) score += 10;
    if (p.isCombust) score -= 14;
    if (p.isRetrograde && !['Rahu', 'Ketu'].includes(p.id)) score += 6; // Cheshta Bala boost
    score = Math.max(12, Math.min(98, Math.round(score)));

    // Check dispositor strength for nodes
    const dispositor = byId[RASHIS[p.rashiNum - 1].lord];

    return {
      id: p.id,
      planet: p,
      ownedHouses,
      functionalRole,
      isMaraka: roles.marakas.includes(p.id),
      baladi: avastha.baladi,
      jagradadi: avastha.jagradadi,
      digBalaPct,
      isVargottama,
      score,
      dispositorId: dispositor?.id || RASHIS[p.rashiNum - 1].lord,
    };
  });
}

/**
 * Evaluate a Gochara (planetary transit) from Natal Moon with Ashtakavarga weighting.
 */
function evaluateGochara(planetId, transitRashiNum, natalMoonRashiNum, ashtakavarga) {
  const fromMoon = houseDist(natalMoonRashiNum, transitRashiNum);
  const savBindus = ashtakavarga.savByRashi[transitRashiNum - 1];
  const bavBindus = ashtakavarga.bav[planetId] ? ashtakavarga.bav[planetId][transitRashiNum - 1] : null;

  const auspiciousHouses = {
    Jupiter: [2, 5, 7, 9, 11],
    Saturn: [3, 6, 11],
    Rahu: [3, 6, 11],
    Ketu: [3, 6, 11],
  };

  const isClassicGood = (auspiciousHouses[planetId] || []).includes(fromMoon);
  const isStrongSign = savBindus >= 29 || (bavBindus !== null && bavBindus >= 5);
  const isWeakSign = savBindus <= 24 || (bavBindus !== null && bavBindus <= 2);

  let tone = 'Neutral';
  if (isClassicGood && !isWeakSign) tone = 'Favorable';
  else if (isClassicGood && isWeakSign) tone = 'Moderate';
  else if (!isClassicGood && isStrongSign) tone = 'Constructive';
  else tone = 'Challenging';

  let note = '';
  if (planetId === 'Jupiter') {
    if (isClassicGood) {
      note = `Auspicious Guru transit (${fromMoon}th from Moon) expanding wisdom, opportunities, and supportive alliances.`;
    } else if (fromMoon === 1) {
      note = `Jupiter transits natal Moon (Janma Guru) — inward growth, self-renewal, and mindful pacing.`;
    } else {
      note = `Jupiter in ${fromMoon}th from Moon — steady behind-the-scenes preparation; ${savBindus >= 28 ? 'buffered by strong Ashtakavarga Bindus' : 'avoid overextending commitments'}.`;
    }
  } else if (planetId === 'Saturn') {
    if (isClassicGood) {
      note = `Productive Shani transit (${fromMoon}th from Moon) rewarding sustained discipline, career consolidation, and tangible gains.`;
    } else if ([12, 1, 2].includes(fromMoon)) {
      note = `Sade Sati phase (${fromMoon}th from Moon) — karmic restructuring, patience, and building durable long-term foundations.`;
    } else if (fromMoon === 4 || fromMoon === 8) {
      note = `Kantaka / Ashtama Shani (${fromMoon}th from Moon) — deliberate effort, domestic/professional reorganization, and careful health habits.`;
    } else {
      note = `Saturn in ${fromMoon}th from Moon — methodical progress through structured execution.`;
    }
  } else {
    note = isClassicGood
      ? `Supportive nodal transit (${fromMoon}th from Moon) favoring unconventional breakthroughs and ambition.`
      : `Nodal transit in ${fromMoon}th from Moon — shifts perspective and encourages clarity before major leaps.`;
  }

  return {
    planetId,
    rashiNum: transitRashiNum,
    rashi: RASHIS[transitRashiNum - 1],
    fromMoon,
    savBindus,
    bavBindus,
    tone,
    note,
  };
}

/**
 * Generate a 5-year Future Forecast Timeline combining Vimshottari Dasha periods
 * with real astronomical sidereal transits (Jupiter, Saturn, Rahu/Ketu) and Ashtakavarga Bindus.
 */
function buildFutureForecast(kundli, profilesById, ashtakavarga, referenceDate = new Date()) {
  const moon = kundli.planets.find((p) => p.id === 'Moon');
  const startYear = referenceDate.getUTCFullYear();

  // Flatten all Antardashas across the 120-year cycle for timeline matching
  const allAntars = [];
  for (const m of kundli.dasha.mahadashas) {
    for (const a of m.antardashas) {
      allAntars.push({
        mahaLord: m.lord,
        antarLord: a.lord,
        startMs: a.startMs,
        endMs: a.endMs,
        startLabel: a.startLabel,
        endLabel: a.endLabel,
      });
    }
  }

  const getTransitsAtDate = (year, month, day) => {
    const raw = computeSiderealChart({
      year,
      month,
      day,
      hour: 12,
      minute: 0,
      second: 0,
      tzOffset: 0,
      lat: kundli.meta.lat,
      lon: kundli.meta.lon,
      ayanamsha: kundli.meta.ayanamshaSystem,
      nodeType: kundli.meta.nodeType,
    });
    const map = {};
    for (const id of ['Jupiter', 'Saturn', 'Rahu', 'Ketu']) {
      const p = raw.planets.find((x) => x.id === id);
      const det = longitudeDetails(p.siderealLon);
      map[id] = evaluateGochara(id, det.rashiNum, moon.rashiNum, ashtakavarga);
    }
    return map;
  };

  // Current transits right now
  const currentTransits = getTransitsAtDate(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth() + 1,
    referenceDate.getUTCDate()
  );

  // Active Dasha deep narrative
  const activeMaha = kundli.dasha.currentMaha;
  const activeAntar = kundli.dasha.currentAntar;
  let currentPhaseSummary = null;

  if (activeMaha) {
    const mProf = profilesById[activeMaha.lord];
    const aProf = activeAntar ? profilesById[activeAntar.lord] : null;

    let relationshipNote = '';
    if (aProf) {
      const dist = houseDist(mProf.planet.rashiNum, aProf.planet.rashiNum);
      if ([1, 5, 9].includes(dist)) {
        relationshipNote = `The Dasha lords form a harmonious ${dist === 1 ? 'conjunction' : 'trine (1/5/9)'}, aligning effort with smooth momentum.`;
      } else if ([4, 7, 10].includes(dist)) {
        relationshipNote = `The Dasha lords sit in mutual Kendra (${dist}th apart), producing active visible events and decisive progress.`;
      } else if ([6, 8].includes(dist)) {
        relationshipNote = `The Dasha lords stand in Shadashtaka (6/8 axis), signaling a transformative period that rewards adaptability and strategic patience.`;
      } else if ([2, 12].includes(dist)) {
        relationshipNote = `The Dasha lords are in Dwirdwadasha (2/12 axis), indicating reallocation of resources, travel, or quiet restructuring.`;
      } else {
        relationshipNote = `The Dasha lords occupy a ${dist}th-house relation, supporting steady incremental progress.`;
      }
    }

    const mHouses = mProf.ownedHouses.length
      ? `House ${mProf.ownedHouses.join(' & ')}`
      : `House ${mProf.planet.house} (nodal axis)`;
    const aHouses = aProf
      ? aProf.ownedHouses.length
        ? `House ${aProf.ownedHouses.join(' & ')}`
        : `House ${aProf.planet.house} (nodal axis)`
      : '';

    currentPhaseSummary = {
      title: activeAntar
        ? `${activeMaha.lord} Mahadasha · ${activeAntar.lord} Antardasha`
        : `${activeMaha.lord} Mahadasha`,
      period: activeAntar
        ? `${activeAntar.startLabel} — ${activeAntar.endLabel}`
        : `${activeMaha.startLabel} — ${activeMaha.endLabel}`,
      mahaRole: `${activeMaha.lord} (${mProf.functionalRole}, ${mProf.baladi.name}, Strength ${mProf.score}/100)`,
      antarRole: aProf
        ? `${activeAntar.lord} (${aProf.functionalRole}, ${aProf.baladi.name}, Strength ${aProf.score}/100)`
        : null,
      narrative:
        `${activeMaha.lord} activates ${mHouses} from its placement in House ${mProf.planet.house} (${mProf.planet.rashi.sa}). ` +
        (aProf
          ? `During the ${activeAntar.lord} sub-period, themes of ${aHouses} and House ${aProf.planet.house} (${aProf.planet.rashi.sa}) come to the foreground. ${relationshipNote}`
          : ''),
    };
  }

  // Year-by-year 5-year horizon (startYear .. startYear + 4)
  const yearlyTimeline = [];
  for (let offset = 0; offset < 5; offset++) {
    const yr = startYear + offset;
    const yrStartMs = Date.UTC(yr, 0, 1);
    const yrEndMs = Date.UTC(yr, 11, 31, 23, 59, 59);
    const transits = getTransitsAtDate(yr, 6, 15); // Mid-year planetary backdrop

    const overlappingDashas = allAntars.filter((a) => a.endMs >= yrStartMs && a.startMs <= yrEndMs);
    const primaryDasha = overlappingDashas[0] || null;

    // Score the year from Dasha functional nature + Jupiter/Saturn Gochara + Ashtakavarga
    let yrScore = 55;
    if (primaryDasha) {
      const mP = profilesById[primaryDasha.mahaLord];
      const aP = profilesById[primaryDasha.antarLord];
      if (['Yogakaraka', 'Functional Benefic'].includes(mP.functionalRole)) yrScore += 12;
      if (['Yogakaraka', 'Functional Benefic'].includes(aP.functionalRole)) yrScore += 10;
      if (mP.functionalRole === 'Functional Malefic') yrScore -= 6;
      if (aP.functionalRole === 'Functional Malefic') yrScore -= 6;
      yrScore += Math.round(((mP.score + aP.score) / 2 - 55) * 0.25);
    }

    if (transits.Jupiter.tone === 'Favorable') yrScore += 12;
    else if (transits.Jupiter.tone === 'Challenging') yrScore -= 6;

    if (transits.Saturn.tone === 'Favorable') yrScore += 10;
    else if (transits.Saturn.tone === 'Challenging') yrScore -= 9;

    yrScore = Math.max(25, Math.min(95, yrScore));

    const outlook =
      yrScore >= 72
        ? { label: 'Expansion & Opportunity', code: 'auspicious' }
        : yrScore >= 54
        ? { label: 'Steady Consolidation', code: 'mitigated' }
        : { label: 'Restructuring & Discipline', code: 'present' };

    const dashaLabels = overlappingDashas.map(
      (d) => `${d.mahaLord}–${d.antarLord} (until ${d.endLabel})`
    );

    // Derive concrete yearly guidance from the active Antardasha houses + Jupiter/Saturn transits
    const focusAreas = [];
    if (primaryDasha) {
      const aP = profilesById[primaryDasha.antarLord];
      const hFocus = aP.ownedHouses.length ? aP.ownedHouses : [aP.planet.house];
      const themeNames = hFocus.map((h) => HOUSE_INFO[h - 1].title).join(' & ');
      focusAreas.push(`Primary Dasha focus: ${themeNames} (activated by ${primaryDasha.antarLord} in House ${aP.planet.house}).`);
    }
    focusAreas.push(
      `Guru (Jupiter) in ${transits.Jupiter.rashi.sa} (${transits.Jupiter.fromMoon}th from Moon, ${transits.Jupiter.savBindus} SAV Bindus): ${transits.Jupiter.tone.toLowerCase()} support.`
    );
    focusAreas.push(
      `Shani (Saturn) in ${transits.Saturn.rashi.sa} (${transits.Saturn.fromMoon}th from Moon, ${transits.Saturn.savBindus} SAV Bindus): ${transits.Saturn.tone.toLowerCase()} pace.`
    );

    yearlyTimeline.push({
      year: yr,
      score: yrScore,
      outlook,
      dashaPeriods: dashaLabels.length ? dashaLabels : ['Outside 120-year Vimshottari window'],
      jupiter: transits.Jupiter,
      saturn: transits.Saturn,
      rahu: transits.Rahu,
      focusAreas,
    });
  }

  return {
    asOf: formatShortDate(referenceDate.getTime()),
    currentPhaseSummary,
    currentTransits,
    yearlyTimeline,
  };
}

/**
 * Build the complete BPHS + Brihat Jataka Birth Chart Analysis & Future Prediction Report.
 */
export function generateClassicalAnalysis(kundli, referenceDate = new Date()) {
  const lagnaNum = kundli.ascendant.rashiNum;
  const lagnaRashi = kundli.ascendant.rashi;
  const moon = kundli.planets.find((p) => p.id === 'Moon');
  const sun = kundli.planets.find((p) => p.id === 'Sun');
  const jupiter = kundli.planets.find((p) => p.id === 'Jupiter');
  const venus = kundli.planets.find((p) => p.id === 'Venus');
  const byId = Object.fromEntries(kundli.planets.map((p) => [p.id, p]));

  const aspects = computePlanetaryAspects(kundli.planets);
  const ashtakavarga = computeAshtakavarga(kundli);
  const shadbala = computeShadbala(kundli, aspects);
  const charaKarakas = computeCharaKarakas(kundli.planets);
  const arudhaLagna = computeArudhaLagna(kundli);
  const planetaryProfiles = buildPlanetaryProfiles(kundli);
  const profilesById = Object.fromEntries(planetaryProfiles.map((p) => [p.id, p]));
  const specialYogas = detectClassicalYogas(kundli, aspects);

  const lordOfHouse = (h) => RASHIS[((lagnaNum - 1 + h - 1) % 12)].lord;
  const planetsInHouse = (h) => kundli.planets.filter((p) => p.house === h);

  const ak = charaKarakas[0];
  const amk = charaKarakas[1];
  const dk = charaKarakas[6];

  // --- Life Pillar 1: Personality, Vitality & Soul Path (BPHS Ch. 12, 24, 29, 32) ---
  const h1LordId = lordOfHouse(1);
  const h1Lord = byId[h1LordId];
  const h1Occ = planetsInHouse(1);
  const h1Asp = aspects.aspectsOnHouse[1];
  const h1Sav = ashtakavarga.savByHouse[0];

  const personalityText =
    `Rising sign is ${lagnaRashi.sa} (${lagnaRashi.en}, ${lagnaRashi.element} · ${lagnaRashi.modality}), ruled by ${h1LordId}. ` +
    `Per BPHS Ch. 24, the Lagna Lord ${h1LordId} is placed in House ${h1Lord.house} (${HOUSE_INFO[h1Lord.house - 1].title}) in ${h1Lord.rashi.sa} (${h1Lord.dignity.short}, ${profilesById[h1LordId].baladi.name}), channeling life energy toward ${HOUSE_INFO[h1Lord.house - 1].themes.toLowerCase()} ` +
    (h1Occ.length ? `House 1 hosts ${h1Occ.map((p) => p.id).join(', ')}, visibly shaping temperament. ` : '') +
    (h1Asp.length ? `It receives full Graha Drishti (BPHS Ch. 26) from ${h1Asp.join(', ')}. ` : '') +
    `Your Atmakaraka (BPHS Ch. 32) is ${ak.planet.id} (${ak.planet.degShort} in ${ak.planet.rashi.sa}), pointing the soul's growth toward ${ATMAKARAKA_THEMES[ak.planet.id]}. ` +
    `Arudha Lagna (BPHS Ch. 29) falls in ${arudhaLagna.rashi.sa} (House ${arudhaLagna.house}), indicating how your public reputation manifests.`;

  // --- Life Pillar 2: Career & Livelihood (Brihat Jataka Ch. 10 Karmajiva + BPHS Ch. 21) ---
  const h10LordId = lordOfHouse(10);
  const h10Lord = byId[h10LordId];
  const h10NavLordId = h10Lord.navamshaRashi.lord; // Varahamihira's Brihat Jataka Ch. 10 signature rule!
  const h10Occ = planetsInHouse(10);
  const h10Sav = ashtakavarga.savByHouse[9];
  const d10Lagna = kundli.charts.d10.lagnaRashi;

  const careerText =
    `The 10th house (Karma Bhava) is ${RASHIS[(lagnaNum - 1 + 9) % 12].sa}, ruled by ${h10LordId}, placed in House ${h10Lord.house} (${h10Lord.rashi.sa}, ${h10Lord.dignity.short}) with ${h10Sav.bindus} Sarvashtakavarga Bindus (${h10Sav.rating}). ` +
    (h10Occ.length ? `Planets in the 10th house (${h10Occ.map((p) => p.id).join(', ')}) add direct executive momentum. ` : '') +
    `Applying Varahamihira's Karmajiva rule (Brihat Jataka Ch. 10), the 10th lord ${h10LordId} occupies a ${h10Lord.navamshaRashi.sa} Navamsha ruled by ${h10NavLordId}, strongly favoring ${KARMAJIVA_DOMAINS[h10NavLordId]}. ` +
    `Your Amatyakaraka ${amk.planet.id} (House ${amk.planet.house}) and Dasamsha (D-10) rising sign ${d10Lagna.sa} reinforce career fulfillment through structured expertise.`;

  // --- Life Pillar 3: Wealth & Financial Trajectory (BPHS Ch. 13, 22, 41 & SAV) ---
  const h2LordId = lordOfHouse(2);
  const h11LordId = lordOfHouse(11);
  const h2Lord = byId[h2LordId];
  const h11Lord = byId[h11LordId];
  const h2Sav = ashtakavarga.savByHouse[1];
  const h11Sav = ashtakavarga.savByHouse[10];
  const h12Sav = ashtakavarga.savByHouse[11];

  const wealthText =
    `Accumulated wealth (2nd house, ${h2Sav.bindus} Bindus) is governed by ${h2LordId} in House ${h2Lord.house} (${h2Lord.rashi.sa}), while income & gains (11th house, ${h11Sav.bindus} Bindus) are ruled by ${h11LordId} in House ${h11Lord.house} (${h11Lord.rashi.sa}). ` +
    (h11Sav.bindus >= h12Sav.bindus
      ? `In Brihat Jataka Ashtakavarga balance, 11th-house gains (${h11Sav.bindus} Bindus) outweigh 12th-house expenditure (${h12Sav.bindus} Bindus), indicating natural savings capacity over time. `
      : `Because 12th-house Bindus (${h12Sav.bindus}) exceed 11th-house Bindus (${h11Sav.bindus}), deliberate budgeting and structured long-term investing help retain inflows. `) +
    `Natural Dhana Karaka Jupiter sits in House ${jupiter.house} (${jupiter.rashi.sa}, Strength ${profilesById.Jupiter.score}/100).`;

  // --- Life Pillar 4: Marriage, Partnerships & Home (BPHS Ch. 15, 18 & Navamsha D-9) ---
  const h7LordId = lordOfHouse(7);
  const h7Lord = byId[h7LordId];
  const h7Occ = planetsInHouse(7);
  const h7Asp = aspects.aspectsOnHouse[7];
  const h4Sav = ashtakavarga.savByHouse[3];
  const d9Lagna = kundli.charts.d9.lagnaRashi;

  const relationshipText =
    `The 7th house (Yuvati Bhava) falls in ${RASHIS[(lagnaNum - 1 + 6) % 12].sa}, ruled by ${h7LordId} in House ${h7Lord.house} (${h7Lord.rashi.sa}, ${h7Lord.dignity.short}). ` +
    (h7Occ.length ? `With ${h7Occ.map((p) => p.id).join(', ')} in the 7th house, partnership plays a central role in personal evolution. ` : '') +
    (h7Asp.length ? `House 7 receives aspects from ${h7Asp.join(', ')}. ` : '') +
    `Relationship significator Venus is in House ${venus.house} (${venus.rashi.sa}, ${venus.dignity.short}), Darakaraka is ${dk.planet.id} (House ${dk.planet.house}), and your Navamsha (D-9) Lagna in ${d9Lagna.sa} reveals deep marital dharma. Domestic happiness (4th house) holds ${h4Sav.bindus} SAV Bindus (${h4Sav.rating}).`;

  // --- Life Pillar 5: Mind, Intellect & Fortune (BPHS Ch. 16, 20) ---
  const h5LordId = lordOfHouse(5);
  const h9LordId = lordOfHouse(9);
  const h5Lord = byId[h5LordId];
  const h9Lord = byId[h9LordId];
  const roles = BPHS_LAGNA_ROLES[lagnaNum];
  const bestPlanets = [...roles.yogakarakas, ...roles.benefics.filter((b) => !roles.yogakarakas.includes(b))];

  const fortuneText =
    `Intellect & creative merit (5th lord ${h5LordId}) resides in House ${h5Lord.house} (${h5Lord.rashi.sa}), and Fortune & Dharma (9th lord ${h9LordId}) resides in House ${h9Lord.house} (${h9Lord.rashi.sa}). ` +
    `Moon in ${moon.rashi.sa} (${moon.nakshatra.name} Pada ${moon.pada}) governs emotional intuition while Sun in ${sun.rashi.sa} (House ${sun.house}) anchors inner purpose. ` +
    `Per BPHS Ch. 34 for ${lagnaRashi.sa} Lagna, your prime functional benefics${roles.yogakarakas.length ? ` (led by Yogakaraka ${roles.yogakarakas.join(', ')})` : ''} are ${bestPlanets.join(', ')}.`;

  const lifePillars = [
    { id: 'personality', title: 'Personality, Vitality & Soul Path', source: 'BPHS Ch. 12, 24, 29 & 32', text: personalityText },
    { id: 'career', title: 'Career, Status & Livelihood (Karmajiva)', source: 'Brihat Jataka Ch. 10 & BPHS Ch. 21', text: careerText },
    { id: 'wealth', title: 'Wealth, Assets & Financial Balance', source: 'BPHS Ch. 13, 22, 41 & SAV', text: wealthText },
    { id: 'relationships', title: 'Marriage, Partnerships & Domestic Peace', source: 'BPHS Ch. 15, 18 & Navamsha D-9', text: relationshipText },
    { id: 'fortune', title: 'Intellect, Dharma & Functional Benefics', source: 'BPHS Ch. 16, 20 & 34', text: fortuneText },
  ];

  const futureForecast = buildFutureForecast(kundli, profilesById, ashtakavarga, referenceDate);

  return {
    lagnaRoles: roles,
    aspects,
    ashtakavarga,
    shadbala,
    charaKarakas,
    arudhaLagna,
    planetaryProfiles,
    specialYogas,
    lifePillars,
    futureForecast,
  };
}
