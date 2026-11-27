/**
 * High-precision Sidereal Astronomical Ephemeris Engine for Vedic Astrology (Jyotish).
 *
 * Implements:
 * - Julian Day (UT) & Delta-T (TT - UT) conversion (Meeus Ch. 7 & Espenak-Meeus)
 * - Nutation in longitude/obliquity & True Obliquity of the Ecliptic (Meeus Ch. 22)
 * - Lahiri (Chitrapaksha), Raman, KP (Krishnamurti), and True Citra Ayanamsha
 * - Apparent Solar longitude & Earth radius vector (Meeus Ch. 25)
 * - Lunar longitude via 60-term ELP-2000/82 periodic series (Meeus Ch. 47)
 * - Geocentric longitudes & daily speeds for Mercury, Venus, Mars, Jupiter, Saturn
 *   using JPL Standish J2000 elements with Kepler solver, light-time correction,
 *   and Jupiter-Saturn Great Inequality perturbations
 * - Mean & True Lunar Nodes (Rahu / Ketu)
 * - Local Sidereal Time (GAST + Longitude) & exact Ascendant (Lagna)
 */

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

export function norm360(deg) {
  let d = deg % 360;
  if (d < 0) d += 360;
  return d;
}

export function norm180(deg) {
  let d = norm360(deg);
  if (d > 180) d -= 360;
  return d;
}

function sinD(deg) {
  return Math.sin(deg * DEG2RAD);
}

function cosD(deg) {
  return Math.cos(deg * DEG2RAD);
}

function tanD(deg) {
  return Math.tan(deg * DEG2RAD);
}

/**
 * Convert local civil date/time + UTC timezone offset (in hours) to Julian Day (UT).
 */
export function dateToJD(year, month, day, hour = 0, minute = 0, second = 0, tzOffsetHours = 0) {
  const utHours = hour + minute / 60 + second / 3600 - tzOffsetHours;
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  // Gregorian calendar reform: Oct 15, 1582
  const isGregorian =
    year > 1582 ||
    (year === 1582 && (month > 10 || (month === 10 && day >= 15)));
  const A = Math.floor(y / 100);
  const B = isGregorian ? 2 - A + Math.floor(A / 4) : 0;

  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    utHours / 24 +
    B -
    1524.5
  );
}

/**
 * Approximate Delta-T = TT - UT in seconds (Espenak & Meeus polynomials).
 */
export function estimateDeltaT(year) {
  const y = year;
  if (y >= 2005 && y < 2050) {
    const t = y - 2000;
    return 62.92 + 0.32217 * t + 0.005589 * t * t;
  }
  if (y >= 1986 && y < 2005) {
    const t = y - 2000;
    return 63.86 + 0.3345 * t - 0.060374 * t * t + 0.0017275 * t ** 3 + 0.000651814 * t ** 4;
  }
  if (y >= 1961 && y < 1986) {
    const t = y - 1975;
    return 45.45 + 1.067 * t - (t * t) / 260 - (t ** 3) / 718;
  }
  if (y >= 1941 && y < 1961) {
    const t = y - 1950;
    return 29.07 + 0.407 * t - (t * t) / 233 + (t ** 3) / 2547;
  }
  if (y >= 1920 && y < 1941) {
    const t = y - 1920;
    return 21.2 + 0.84493 * t - 0.0761 * t * t + 0.0020936 * t ** 3;
  }
  if (y >= 1900 && y < 1920) {
    const t = y - 1900;
    return -2.79 + 1.494119 * t - 0.0598939 * t * t + 0.0061966 * t ** 3 - 0.000197 * t ** 4;
  }
  if (y >= 1860 && y < 1900) {
    const t = y - 1860;
    return 7.62 + 0.5737 * t - 0.251754 * t * t + 0.01680668 * t ** 3 - 0.0004473624 * t ** 4;
  }
  if (y >= 1800 && y < 1860) {
    const t = y - 1800;
    return 13.72 - 0.332447 * t + 0.0068612 * t * t + 0.0041116 * t ** 3 - 0.00037436 * t ** 4;
  }
  if (y >= 2050 && y <= 2150) {
    return -20 + 32 * ((y - 1820) / 100) ** 2 - 0.5628 * (2150 - y);
  }
  const u = (y - 1820) / 100;
  return -20 + 32 * u * u;
}

/**
 * Nutation in longitude (dPsi, degrees), nutation in obliquity (dEps, degrees),
 * mean obliquity (eps0, degrees), and true obliquity (eps, degrees) — Meeus Ch. 22.
 */
export function computeNutationAndObliquity(jde) {
  const T = (jde - 2451545.0) / 36525.0;
  const T2 = T * T;
  const T3 = T2 * T;

  const omega = norm360(125.04452 - 1934.136261 * T + 0.0020708 * T2 + T3 / 450000);
  const L = norm360(280.4665 + 36000.7698 * T);
  const Lp = norm360(218.3165 + 481267.8813 * T);

  // Arcseconds
  const dPsiArcsec =
    -17.20 * sinD(omega) -
    1.32 * sinD(2 * L) -
    0.23 * sinD(2 * Lp) +
    0.21 * sinD(2 * omega);
  const dEpsArcsec =
    9.20 * cosD(omega) +
    0.57 * cosD(2 * L) +
    0.10 * cosD(2 * Lp) -
    0.09 * cosD(2 * omega);

  const eps0Arcsec = 84381.448 - 46.8150 * T - 0.00059 * T2 + 0.001813 * T3;
  const eps0 = eps0Arcsec / 3600;
  const dPsi = dPsiArcsec / 3600;
  const dEps = dEpsArcsec / 3600;

  return { dPsi, dEps, eps0, eps: eps0 + dEps, omega };
}

/**
 * Compute Ayanamsha in degrees for a given JDE and system.
 * Systems: 'lahiri' (Chitrapaksha), 'raman', 'kp', 'true_citra'.
 */
export function getAyanamsha(jde, system = 'lahiri') {
  const T = (jde - 2451545.0) / 36525.0;
  const { dPsi } = computeNutationAndObliquity(jde);

  // General precession in longitude relative to J2000 (IAU 2006 / Lieske)
  const precessionDeg = (5028.796195 * T + 1.1054348 * T * T) / 3600;

  // J2000.0 base offsets (degrees) calibrated to Swiss Ephemeris / Indian Astronomical Ephemeris
  const baseAtJ2000 = {
    lahiri: 23.85709233,     // 23° 51' 25.53" (Lahiri / Chitrapaksha)
    raman: 22.4105,          // 22° 24' 37.80" (B.V. Raman)
    kp: 23.75709233,         // 23° 45' 25.53" (Krishnamurti Paddhati)
    true_citra: 23.84180556, // 23° 50' 30.50" (True Citra / Spica at 180°)
  };

  const base = baseAtJ2000[system] ?? baseAtJ2000.lahiri;
  return base + precessionDeg + dPsi;
}

/**
 * Apparent Geocentric Solar Longitude (degrees) and Earth-Sun distance R (AU) — Meeus Ch. 25.
 */
export function computeSunTropical(jde) {
  const T = (jde - 2451545.0) / 36525.0;
  const T2 = T * T;

  const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T2);
  const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T2);
  const e = 0.016708634 - 0.000042037 * T - 0.0000001267 * T2;

  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T2) * sinD(M) +
    (0.019993 - 0.000101 * T) * sinD(2 * M) +
    0.000289 * sinD(3 * M);

  const trueLon = norm360(L0 + C);
  const nu = M + C;
  const R = (1.000001018 * (1 - e * e)) / (1 + e * cosD(nu));

  const omega = 125.04 - 1934.136 * T;
  const apparentLon = norm360(trueLon - 0.00569 - 0.00478 * sinD(omega));

  return { lon: apparentLon, trueLon, R };
}

/**
 * Meeus Table 47.A: 60 periodic terms for Moon's longitude (ELP-2000/82 truncated).
 * Format: [D, M, Mp, F, coeff_in_1e-6_deg]
 */
const MOON_LON_TERMS = [
  [0, 0, 1, 0, 6288774],
  [2, 0, -1, 0, 1274027],
  [2, 0, 0, 0, 658314],
  [0, 0, 2, 0, 213618],
  [0, 1, 0, 0, -185116],
  [0, 0, 0, 2, -114332],
  [2, 0, -2, 0, 58793],
  [2, -1, -1, 0, 57066],
  [2, 0, 1, 0, 53322],
  [2, -1, 0, 0, 45758],
  [0, 1, -1, 0, -40923],
  [1, 0, 0, 0, -34720],
  [0, 1, 1, 0, -30383],
  [2, 0, 0, -2, 15327],
  [0, 0, 1, 2, -12528],
  [0, 0, 1, -2, 10980],
  [4, 0, -1, 0, 10675],
  [0, 0, 3, 0, 10034],
  [4, 0, -2, 0, 8548],
  [2, 1, -1, 0, -7888],
  [2, 1, 0, 0, -6766],
  [1, 0, -1, 0, -5163],
  [1, 1, 0, 0, 4987],
  [2, -1, 1, 0, 4036],
  [2, 0, 2, 0, 3994],
  [4, 0, 0, 0, 3861],
  [2, 0, -3, 0, 3665],
  [0, 1, -2, 0, -2689],
  [2, 0, -1, 2, -2602],
  [2, -1, -2, 0, 2390],
  [1, 0, 1, 0, -2348],
  [2, -2, 0, 0, 2236],
  [0, 1, 2, 0, -2120],
  [0, 2, 0, 0, -2069],
  [2, -2, -1, 0, 2048],
  [2, 0, 1, -2, -1773],
  [2, 0, 0, 2, -1595],
  [4, -1, -1, 0, 1215],
  [0, 0, 2, 2, -1110],
  [3, 0, -1, 0, -892],
  [2, 1, 1, 0, -810],
  [4, -1, -2, 0, 759],
  [0, 2, -1, 0, -713],
  [2, 2, -1, 0, -700],
  [2, 1, -2, 0, 691],
  [2, -1, 0, -2, 596],
  [4, 0, 1, 0, 549],
  [0, 0, 4, 0, 537],
  [4, -1, 0, 0, 520],
  [1, 0, -2, 0, -487],
  [2, 1, 0, -2, -399],
  [0, 0, 2, -2, -381],
  [1, 1, 1, 0, 351],
  [3, 0, -2, 0, -340],
  [4, 0, -3, 0, 330],
  [2, -1, 2, 0, 327],
  [0, 2, 1, 0, -323],
  [1, 1, -1, 0, 299],
  [2, 0, 3, 0, 294],
  [2, 0, -1, -2, 0],
];

/**
 * Apparent Geocentric Lunar Longitude (degrees) — Meeus Ch. 47.
 * Accuracy: ~10 arcseconds.
 */
export function computeMoonTropical(jde) {
  const T = (jde - 2451545.0) / 36525.0;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;

  const Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000);
  const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000);
  const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000);
  const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000);
  const F = norm360(93.2720950 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000);

  const A1 = norm360(119.75 + 131.849 * T);
  const A2 = norm360(53.09 + 479264.290 * T);
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const E2 = E * E;

  let sigmaL = 0;
  for (let i = 0; i < MOON_LON_TERMS.length; i++) {
    const [d, m, mp, f, coeff] = MOON_LON_TERMS[i];
    if (coeff === 0) continue;
    let term = coeff * sinD(d * D + m * M + mp * Mp + f * F);
    const absM = Math.abs(m);
    if (absM === 1) term *= E;
    else if (absM === 2) term *= E2;
    sigmaL += term;
  }

  // Additive planetary & Earth-flattening corrections
  sigmaL += 3958 * sinD(A1) + 1962 * sinD(Lp - F) + 318 * sinD(A2);

  const { dPsi } = computeNutationAndObliquity(jde);
  const lon = norm360(Lp + sigmaL / 1000000 + dPsi);
  return { lon };
}

/**
 * Compute Mean and True Rahu (North Lunar Node) and Ketu (South Node) tropical longitudes.
 */
export function computeLunarNodesTropical(jde, nodeType = 'mean') {
  const T = (jde - 2451545.0) / 36525.0;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;

  const meanNode = norm360(
    125.0445479 - 1934.1362891 * T + 0.0020754 * T2 + T3 / 467441 - T4 / 60616000
  );

  let rahu = meanNode;
  if (nodeType === 'true') {
    const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T2);
    const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T2);
    const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T2);
    const F = norm360(93.2720950 + 483202.0175233 * T - 0.0036539 * T2);

    const trueCorr =
      -1.4979 * sinD(2 * (D - F)) -
      0.1500 * sinD(M) -
      0.1226 * sinD(2 * D) +
      0.1176 * sinD(2 * F) -
      0.0801 * sinD(2 * (Mp - F));
    rahu = norm360(meanNode + trueCorr);
  }

  const { dPsi } = computeNutationAndObliquity(jde);
  rahu = norm360(rahu + dPsi);
  const ketu = norm360(rahu + 180);
  return { rahu, ketu };
}

/**
 * JPL Standish J2000 Keplerian Orbital Elements (valid 1800–2050, extended with b, c, s, f terms).
 * Source: JPL Solar System Dynamics — Approximate Positions of the Planets (Table 1 & 2a).
 */
const PLANET_ELEMENTS = {
  Mercury: {
    a: [0.38709927, 0.00000037],
    e: [0.20563593, 0.00001906],
    I: [7.00497902, -0.00594749],
    L: [252.25032350, 149472.67411175],
    wBar: [77.45779628, 0.16047689],
    O: [48.33076593, -0.12534081],
  },
  Venus: {
    a: [0.72333566, 0.00000390],
    e: [0.00677672, -0.00004107],
    I: [3.39467605, -0.00078890],
    L: [181.97909950, 58517.81538729],
    wBar: [131.60246718, 0.00268329],
    O: [76.67984255, -0.27769418],
  },
  Earth: {
    a: [1.00000261, 0.00000562],
    e: [0.01671123, -0.00004392],
    I: [-0.00001531, -0.01294668],
    L: [100.46457166, 35999.37244981],
    wBar: [102.93768193, 0.32327364],
    O: [0.0, 0.0],
  },
  Mars: {
    a: [1.52371034, 0.00001847],
    e: [0.09339410, 0.00007882],
    I: [1.84969142, -0.00813131],
    L: [-4.55343205, 19140.30268499],
    wBar: [-23.94362959, 0.44441088],
    O: [49.55953891, -0.29257343],
  },
  Jupiter: {
    a: [5.20288700, -0.00011607],
    e: [0.04838624, -0.00013253],
    I: [1.30439695, -0.00183714],
    L: [34.39644051, 3034.74612775],
    wBar: [14.72847983, 0.21252668],
    O: [100.47390909, 0.20469106],
    extra: { b: -0.00012452, c: 0.06064060, s: -0.35635438, f: 38.35125000 },
  },
  Saturn: {
    a: [9.53667594, -0.00125060],
    e: [0.05386179, -0.00050991],
    I: [2.48599187, 0.00193609],
    L: [49.95424423, 1222.49362201],
    wBar: [92.59887831, -0.41897216],
    O: [113.66242448, -0.28867794],
    extra: { b: 0.00025899, c: -0.13434469, s: 0.87320147, f: 38.35125000 },
  },
};

/**
 * Solve Kepler's Equation E - e*sin(E) = M (degrees) via Newton-Raphson.
 */
function solveKepler(Mdeg, e) {
  const M = norm180(Mdeg) * DEG2RAD;
  let E = M + e * Math.sin(M);
  for (let i = 0; i < 10; i++) {
    const dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= dE;
    if (Math.abs(dE) < 1e-11) break;
  }
  return E;
}

/**
 * Heliocentric J2000 ecliptic Cartesian coordinates (AU) for a planet at JDE.
 */
function heliocentricJ2000(planetName, jde) {
  const el = PLANET_ELEMENTS[planetName];
  const T = (jde - 2451545.0) / 36525.0;

  const a = el.a[0] + el.a[1] * T;
  const e = el.e[0] + el.e[1] * T;
  const I = el.I[0] + el.I[1] * T;
  const L = el.L[0] + el.L[1] * T;
  const wBar = el.wBar[0] + el.wBar[1] * T;
  const O = el.O[0] + el.O[1] * T;

  const w = wBar - O;
  let M = L - wBar;
  if (el.extra) {
    const { b, c, s, f } = el.extra;
    M += b * T * T + c * cosD(f * T) + s * sinD(f * T);
  }

  const E = solveKepler(M, e);
  const xp = a * (Math.cos(E) - e);
  const yp = a * Math.sqrt(1 - e * e) * Math.sin(E);

  const cosO = cosD(O);
  const sinO = sinD(O);
  const cosw = cosD(w);
  const sinw = sinD(w);
  const cosI = cosD(I);
  const sinI = sinD(I);

  const x =
    (cosw * cosO - sinw * sinO * cosI) * xp +
    (-sinw * cosO - cosw * sinO * cosI) * yp;
  const y =
    (cosw * sinO + sinw * cosO * cosI) * xp +
    (-sinw * sinO + cosw * cosO * cosI) * yp;
  const z = sinw * sinI * xp + cosw * sinI * yp;

  return { x, y, z };
}

/**
 * Apparent Geocentric Ecliptic Longitude of Date (tropical, degrees) for Mercury..Saturn.
 * Includes light-time iteration, precession from J2000 to date, nutation, and aberration.
 */
export function computePlanetTropical(planetName, jde) {
  const earth = heliocentricJ2000('Earth', jde);

  // One light-time iteration
  let p = heliocentricJ2000(planetName, jde);
  let dx = p.x - earth.x;
  let dy = p.y - earth.y;
  let dz = p.z - earth.z;
  const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
  const tau = 0.0057755183 * dist; // light-time in days

  p = heliocentricJ2000(planetName, jde - tau);
  dx = p.x - earth.x;
  dy = p.y - earth.y;
  dz = p.z - earth.z;

  // J2000 geocentric ecliptic longitude
  let lonJ2000 = norm360(Math.atan2(dy, dx) * RAD2DEG);

  // Add Jupiter-Saturn mutual perturbation refinements for sub-arcminute accuracy
  const T = (jde - 2451545.0) / 36525.0;
  if (planetName === 'Jupiter' || planetName === 'Saturn') {
    const Mj = norm360(19.8950 + 3034.9057 * T);
    const Ms = norm360(316.9670 + 1222.1138 * T);
    if (planetName === 'Jupiter') {
      lonJ2000 +=
        -0.025 * sinD(2 * Mj - 5 * Ms - 67.6) -
        0.014 * sinD(2 * Mj - 2 * Ms + 21);
    } else {
      lonJ2000 +=
        0.035 * sinD(2 * Mj - 5 * Ms - 67.6) +
        0.018 * sinD(Mj - 2 * Ms - 2);
    }
  }

  // Precess from J2000 ecliptic to mean ecliptic of date
  const precessionDeg = (5028.796195 * T + 1.1054348 * T * T) / 3600;
  const { dPsi } = computeNutationAndObliquity(jde);

  // Annual aberration (~20.4955" * cos(sunLon - lon))
  const sun = computeSunTropical(jde);
  const aberrationDeg = (-20.4955 / 3600) * cosD(sun.trueLon - (lonJ2000 + precessionDeg));

  const apparentLon = norm360(lonJ2000 + precessionDeg + dPsi + aberrationDeg);
  return { lon: apparentLon, dist };
}

/**
 * Compute Tropical Ascendant (Lagna) in degrees from UT Julian Day and geographic coordinates.
 * @param {number} jdUT - Julian Day in Universal Time (UT)
 * @param {number} latDeg - Geographic Latitude (North positive, -66 to +66)
 * @param {number} lonDeg - Geographic Longitude (East positive, -180 to +180)
 * @param {number} jde - Julian Ephemeris Day (TT) for nutation/obliquity
 */
export function computeAscendantTropical(jdUT, latDeg, lonDeg, jde) {
  const T = (jdUT - 2451545.0) / 36525.0;
  const T2 = T * T;
  const T3 = T2 * T;

  // Greenwich Mean Sidereal Time in degrees (Meeus Eq. 12.4)
  const gmst = norm360(
    280.46061837 +
      360.98564736629 * (jdUT - 2451545.0) +
      0.000387933 * T2 -
      T3 / 38710000
  );

  const { dPsi, eps } = computeNutationAndObliquity(jde);
  const gast = norm360(gmst + dPsi * cosD(eps));
  const lst = norm360(gast + lonDeg);

  // Clamp latitude slightly below arctic circle to avoid singularity
  const safeLat = Math.max(-65.5, Math.min(65.5, latDeg));

  const y = cosD(lst);
  const x = -(sinD(lst) * cosD(eps) + tanD(safeLat) * sinD(eps));
  const ascTropical = norm360(Math.atan2(y, x) * RAD2DEG);

  // Midheaven (MC / Dashama Lagna)
  const mcTropical = norm360(Math.atan2(sinD(lst), cosD(lst) * cosD(eps)) * RAD2DEG);

  return { ascTropical, mcTropical, lst, eps };
}

/**
 * Compute all 9 Vedic Grahas + Lagna in Sidereal coordinates.
 *
 * @param {Object} input
 * @param {number} input.year
 * @param {number} input.month - 1..12
 * @param {number} input.day - 1..31
 * @param {number} input.hour - 0..23
 * @param {number} input.minute - 0..59
 * @param {number} input.second - 0..59
 * @param {number} input.tzOffset - UTC offset in hours (e.g. 5.5 for IST)
 * @param {number} input.lat - Latitude in degrees (North +)
 * @param {number} input.lon - Longitude in degrees (East +)
 * @param {string} [input.ayanamsha='lahiri'] - 'lahiri' | 'raman' | 'kp' | 'true_citra'
 * @param {string} [input.nodeType='mean'] - 'mean' | 'true'
 */
export function computeSiderealChart(input) {
  const {
    year,
    month,
    day,
    hour = 0,
    minute = 0,
    second = 0,
    tzOffset = 5.5,
    lat = 28.6139,
    lon = 77.2090,
    ayanamsha: ayanamshaSystem = 'lahiri',
    nodeType = 'mean',
  } = input;

  const jdUT = dateToJD(year, month, day, hour, minute, second, tzOffset);
  const deltaT = estimateDeltaT(year + (month - 1) / 12);
  const jde = jdUT + deltaT / 86400;

  const ayanamshaDeg = getAyanamsha(jde, ayanamshaSystem);
  const { ascTropical, mcTropical, lst, eps } = computeAscendantTropical(jdUT, lat, lon, jde);

  const ascSidereal = norm360(ascTropical - ayanamshaDeg);
  const mcSidereal = norm360(mcTropical - ayanamshaDeg);

  // Helper to compute daily sidereal speed via +/- 0.5 day centered difference
  const dt = 0.5;
  const sunNow = computeSunTropical(jde);
  const sunPrev = computeSunTropical(jde - dt);
  const sunNext = computeSunTropical(jde + dt);

  const moonNow = computeMoonTropical(jde);
  const moonPrev = computeMoonTropical(jde - dt);
  const moonNext = computeMoonTropical(jde + dt);

  const nodesNow = computeLunarNodesTropical(jde, nodeType);
  const nodesPrev = computeLunarNodesTropical(jde - dt, nodeType);
  const nodesNext = computeLunarNodesTropical(jde + dt, nodeType);

  const rawBodies = [
    {
      id: 'Sun',
      tropicalLon: sunNow.lon,
      speed: norm180(sunNext.lon - sunPrev.lon),
    },
    {
      id: 'Moon',
      tropicalLon: moonNow.lon,
      speed: norm180(moonNext.lon - moonPrev.lon),
    },
  ];

  const outerPlanets = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  for (const name of outerPlanets) {
    const cur = computePlanetTropical(name, jde);
    const prev = computePlanetTropical(name, jde - dt);
    const next = computePlanetTropical(name, jde + dt);
    rawBodies.push({
      id: name,
      tropicalLon: cur.lon,
      speed: norm180(next.lon - prev.lon),
    });
  }

  rawBodies.push(
    {
      id: 'Rahu',
      tropicalLon: nodesNow.rahu,
      speed: nodeType === 'mean' ? -0.05295 : norm180(nodesNext.rahu - nodesPrev.rahu),
    },
    {
      id: 'Ketu',
      tropicalLon: nodesNow.ketu,
      speed: nodeType === 'mean' ? -0.05295 : norm180(nodesNext.ketu - nodesPrev.ketu),
    }
  );

  // Order in traditional Vedic sequence: Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu
  const planets = rawBodies.map((body) => {
    const siderealLon = norm360(body.tropicalLon - ayanamshaDeg);
    return {
      id: body.id,
      tropicalLon: body.tropicalLon,
      siderealLon,
      speed: body.speed,
      isRetrograde: body.id === 'Rahu' || body.id === 'Ketu' ? true : body.speed < 0,
    };
  });

  return {
    jdUT,
    jde,
    deltaT,
    lst,
    obliquity: eps,
    ayanamshaSystem,
    ayanamshaDeg,
    nodeType,
    ascendant: {
      id: 'Ascendant',
      tropicalLon: ascTropical,
      siderealLon: ascSidereal,
    },
    mc: {
      tropicalLon: mcTropical,
      siderealLon: mcSidereal,
    },
    planets,
  };
}

/**
 * Format degrees into DD° MM′ SS″ string.
 */
export function formatDMS(deg) {
  const dNorm = norm360(deg);
  let d = Math.floor(dNorm);
  const remM = (dNorm - d) * 60;
  let m = Math.floor(remM);
  let s = Math.round((remM - m) * 60);
  if (s === 60) {
    s = 0;
    m += 1;
  }
  if (m === 60) {
    m = 0;
    d += 1;
  }
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d)}° ${pad(m)}′ ${pad(s)}″`;
}

/**
 * Format degrees inside a 30° sign as DD° MM′.
 */
export function formatSignDM(degInSign) {
  let d = Math.floor(degInSign);
  let m = Math.round((degInSign - d) * 60);
  if (m === 60) {
    m = 0;
    d += 1;
  }
  return `${String(d).padStart(2, '0')}°${String(m).padStart(2, '0')}′`;
}
