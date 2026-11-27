import test from 'node:test';
import assert from 'node:assert/strict';
import { dateToJD, getAyanamsha, computeSiderealChart } from '../js/ephemeris.js';
import { generateJanamKundli } from '../js/jyotish.js';
import { renderNorthIndianSVG, renderSouthIndianSVG } from '../js/charts.js';
import {
  computeAshtakavarga,
  computeAvasthas,
  computeShadbala,
  generateClassicalAnalysis,
} from '../js/predictions.js';
import { parseQuestion, answerAstroQuestion } from '../js/oracle.js';

test('J2000.0 Julian Day and Lahiri Ayanamsha calibration', () => {
  const jd = dateToJD(2000, 1, 1, 12, 0, 0, 0);
  assert.equal(jd, 2451545.0);

  const lahiri = getAyanamsha(jd, 'lahiri');
  // Lahiri at J2000.0 is 23° 51' 25" (~23.857°)
  assert.ok(Math.abs(lahiri - 23.857) < 0.02, `Expected ~23.857°, got ${lahiri}`);
});

test('J2000.0 Planetary Sidereal Positions benchmark', () => {
  const chart = computeSiderealChart({
    year: 2000,
    month: 1,
    day: 1,
    hour: 12,
    minute: 0,
    second: 0,
    tzOffset: 0,
    lat: 28.6139,
    lon: 77.209,
    ayanamsha: 'lahiri',
  });

  const byId = Object.fromEntries(chart.planets.map((p) => [p.id, p]));
  // Sun ~ 256.6° (Sagittarius ~16.6°)
  assert.ok(Math.abs(byId.Sun.siderealLon - 256.6) < 0.15, `Sun got ${byId.Sun.siderealLon}`);
  // Moon ~ 199.4° (Libra ~19.4°)
  assert.ok(Math.abs(byId.Moon.siderealLon - 199.45) < 0.25, `Moon got ${byId.Moon.siderealLon}`);
  // Mars ~ 304.0° (Aquarius ~4.0°)
  assert.ok(Math.abs(byId.Mars.siderealLon - 304.0) < 0.5, `Mars got ${byId.Mars.siderealLon}`);
  // Jupiter ~ 1.4° (Aries ~1.4°)
  assert.ok(Math.abs(byId.Jupiter.siderealLon - 1.4) < 0.5, `Jupiter got ${byId.Jupiter.siderealLon}`);
  // Saturn ~ 16.5° (Aries ~16.5°)
  assert.ok(Math.abs(byId.Saturn.siderealLon - 16.5) < 0.5, `Saturn got ${byId.Saturn.siderealLon}`);
  // Mean Rahu ~ 101.2° (Cancer ~11.2°)
  assert.ok(Math.abs(byId.Rahu.siderealLon - 101.2) < 0.15, `Rahu got ${byId.Rahu.siderealLon}`);
});

test('India Independence Chart (15 Aug 1947, 00:00 IST, New Delhi) benchmark', () => {
  const kundli = generateJanamKundli(
    {
      name: 'India Independence',
      place: 'New Delhi, India',
      year: 1947,
      month: 8,
      day: 15,
      hour: 0,
      minute: 0,
      second: 0,
      tzOffset: 5.5,
      lat: 28.6139,
      lon: 77.209,
      ayanamsha: 'lahiri',
      nodeType: 'mean',
    },
    new Date('2026-01-01T00:00:00Z')
  );

  // Lagna must be Vrishabha (Taurus, #2) around ~7-8°
  assert.equal(kundli.ascendant.rashiNum, 2, `Expected Taurus (2), got ${kundli.ascendant.rashi.sa}`);
  assert.ok(
    kundli.ascendant.degInSign > 6 && kundli.ascendant.degInSign < 9.5,
    `Expected Asc ~7.7° Taurus, got ${kundli.ascendant.degInSign}`
  );

  const byId = Object.fromEntries(kundli.planets.map((p) => [p.id, p]));

  // Rahu in Taurus (House 1), Ketu in Scorpio (House 7)
  assert.equal(byId.Rahu.rashiNum, 2);
  assert.equal(byId.Rahu.house, 1);
  assert.equal(byId.Ketu.rashiNum, 8);
  assert.equal(byId.Ketu.house, 7);

  // Mars in Gemini (House 2)
  assert.equal(byId.Mars.rashiNum, 3);
  assert.equal(byId.Mars.house, 2);

  // 5-planet stellium in Cancer (House 3): Sun, Moon, Mercury, Venus, Saturn
  for (const id of ['Sun', 'Moon', 'Mercury', 'Venus', 'Saturn']) {
    assert.equal(byId[id].rashiNum, 4, `Expected ${id} in Cancer (4), got ${byId[id].rashi.sa}`);
    assert.equal(byId[id].house, 3);
  }

  // Moon in Pushya Nakshatra -> Saturn Vimshottari Mahadasha at birth
  assert.equal(byId.Moon.nakshatra.name, 'Pushya');
  assert.equal(kundli.dasha.birthLord, 'Saturn');
  assert.equal(kundli.dasha.mahadashas.length, 9);

  // Jupiter in Libra (House 6)
  assert.equal(byId.Jupiter.rashiNum, 7);
  assert.equal(byId.Jupiter.house, 6);

  // Vara is Friday (Shukravara)
  assert.equal(kundli.panchang.vara.en, 'Friday');

  // Navamsha chart (D-9) has valid rashi & house placements
  assert.equal(kundli.charts.d9.placements.length, 9);
  assert.equal(kundli.charts.d10.placements.length, 9);
  assert.equal(kundli.charts.chandra.lagnaRashiNum, 4);
});

test('North Indian & South Indian SVG renderers produce valid 12-region charts in EN, HI & KN', () => {
  const kundli = generateJanamKundli({
    name: 'India Independence',
    place: 'New Delhi, India',
    year: 1947,
    month: 8,
    day: 15,
    hour: 0,
    minute: 0,
    second: 0,
    tzOffset: 5.5,
    lat: 28.6139,
    lon: 77.209,
  });

  for (const varga of ['d1', 'd9', 'chandra', 'd10']) {
    for (const lang of ['en', 'hi', 'kn']) {
      const north = renderNorthIndianSVG(kundli, varga, { lang, showDegrees: true });
      const south = renderSouthIndianSVG(kundli, varga, { lang, showDegrees: true });

      assert.ok(north.startsWith('<svg') && north.endsWith('</svg>'));
      assert.ok(south.startsWith('<svg') && south.endsWith('</svg>'));

      if (lang === 'kn') {
        assert.ok(south.includes('ಲಗ್ನ'), `South ${varga} KN should include Kannada Lagna label`);
        assert.ok(north.includes('ಸೂ') || north.includes('ಚಂ'), `North ${varga} KN should include Kannada planet abbreviations`);
      }

      // Exactly 12 clickable house polygons in North Indian & 12 Rashi cells in South Indian
      const northRegions = north.match(/class="chart-region"/g) || [];
      const southRegions = south.match(/class="chart-region"/g) || [];
      assert.equal(northRegions.length, 12, `North ${varga} should have 12 regions`);
      assert.equal(southRegions.length, 12, `South ${varga} should have 12 regions`);
    }
  }
});

test('BPHS + Brihat Jataka analysis: exact 337-Bindu Ashtakavarga, Baladi Avasthas & 5-year Future Forecast', () => {
  const kundli = generateJanamKundli(
    {
      name: 'India Independence',
      place: 'New Delhi, India',
      year: 1947,
      month: 8,
      day: 15,
      hour: 0,
      minute: 0,
      second: 0,
      tzOffset: 5.5,
      lat: 28.6139,
      lon: 77.209,
    },
    new Date('2026-06-15T12:00:00Z')
  );

  // Brihat Jataka Ch. 9: Total Sarvashtakavarga Bindus MUST always equal 337
  const av = computeAshtakavarga(kundli);
  assert.equal(av.totalBindus, 337, `Expected exact 337 Bindus, got ${av.totalBindus}`);
  assert.equal(av.savByHouse.length, 12);

  // BPHS Ch. 45: Odd vs Even sign Baladi Avastha reversal
  const oddInfant = computeAvasthas({ rashiNum: 1, degInSign: 3, dignity: { code: 'exalted' } });
  const evenDormant = computeAvasthas({ rashiNum: 2, degInSign: 3, dignity: { code: 'neutral' } });
  assert.equal(oddInfant.baladi.name, 'Bala (Infant)');
  assert.equal(oddInfant.jagradadi.name, 'Jagrat (Awake)');
  assert.equal(evenDormant.baladi.name, 'Mrita (Dormant)');

  // Complete classical report + 5-year future timeline
  const analysis = generateClassicalAnalysis(kundli, new Date('2026-06-15T12:00:00Z'));
  // For Taurus Lagna (India 1947), Saturn is the sole Yogakaraka per BPHS Ch. 34
  assert.deepEqual(analysis.lagnaRoles.yogakarakas, ['Saturn']);
  assert.equal(analysis.charaKarakas.length, 7);
  assert.equal(analysis.lifePillars.length, 5);
  assert.equal(analysis.futureForecast.yearlyTimeline.length, 5);
  assert.equal(analysis.futureForecast.yearlyTimeline[0].year, 2026);
  assert.equal(analysis.futureForecast.yearlyTimeline[4].year, 2030);

  // BPHS Ch. 27: Six-fold Shadbala validation
  const sb = analysis.shadbala;
  assert.equal(typeof computeShadbala, 'function');
  assert.equal(sb.planets.length, 7);
  const sunSb = sb.planets.find((p) => p.id === 'Sun');
  const satSb = sb.planets.find((p) => p.id === 'Saturn');
  assert.equal(sunSb.naisargika, 60.0);
  assert.equal(satSb.naisargika, 8.57);
  assert.ok(sb.planets.every((p) => p.totalRupas > 0 && p.rank >= 1 && p.rank <= 7));
  assert.equal(sb.strongest.rank, 1);
  assert.equal(sb.weakest.rank, 7);
});

test('Interactive Q&A Oracle parses domain + target year and computes Prashna + timing windows', () => {
  const refDate = new Date('2026-11-27T09:00:00Z');
  const p1 = parseQuestion('When will I get a career promotion in 2028?', refDate);
  assert.equal(p1.domain.id, 'career');
  assert.equal(p1.targetYear, 2028);
  assert.equal(p1.isTimingQuestion, true);

  const p2 = parseQuestion('What does my chart say about marriage & spouse?', refDate);
  assert.equal(p2.domain.id, 'marriage');

  const kundli = generateJanamKundli(
    {
      name: 'Aarav Sharma',
      place: 'New Delhi, India',
      year: 1995,
      month: 7,
      day: 18,
      hour: 9,
      minute: 42,
      second: 0,
      tzOffset: 5.5,
      lat: 28.6139,
      lon: 77.209,
    },
    refDate
  );
  const analysis = generateClassicalAnalysis(kundli, refDate);

  const res = answerAstroQuestion('How will my finances perform in 2027?', kundli, analysis, refDate);
  assert.equal(res.domain.id, 'wealth');
  assert.equal(res.targetYear, 2027);
  assert.ok(res.answer.length > 80);
  assert.ok(res.timingWindows.length > 0);
  assert.equal(res.evidence.length, 5);
  assert.ok(res.combinedScore >= 20 && res.combinedScore <= 98);
});
