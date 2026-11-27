/**
 * Vedic Astrology (Jyotish Shastra) Calculation & Interpretation Engine.
 *
 * Computes Rashis, Nakshatras & Padas, Divisional Charts (D-1, D-9, D-10, Chandra),
 * Planetary Dignities & Combustion, Panchang, Avakahada Chakra,
 * Vimshottari Mahadasha & Antardasha, and Classical Yogas / Doshas.
 */

import { computeSiderealChart, norm360, formatDMS, formatSignDM } from './ephemeris.js';

export const RASHIS = [
  { num: 1, en: 'Aries', sa: 'Mesha', hi: 'मेष', kn: 'ಮೇಷ', shortEn: 'Ar', shortSa: 'Mesh', lord: 'Mars', element: 'Fire', tatva: 'Agni', modality: 'Movable', varna: 'Kshatriya', vashya: 'Chatushpada' },
  { num: 2, en: 'Taurus', sa: 'Vrishabha', hi: 'वृषभ', kn: 'ವೃಷಭ', shortEn: 'Ta', shortSa: 'Vrish', lord: 'Venus', element: 'Earth', tatva: 'Prithvi', modality: 'Fixed', varna: 'Vaishya', vashya: 'Chatushpada' },
  { num: 3, en: 'Gemini', sa: 'Mithuna', hi: 'मिथुन', kn: 'ಮಿಥುನ', shortEn: 'Ge', shortSa: 'Mith', lord: 'Mercury', element: 'Air', tatva: 'Vayu', modality: 'Dual', varna: 'Shudra', vashya: 'Manav' },
  { num: 4, en: 'Cancer', sa: 'Karka', hi: 'कर्क', kn: 'ಕರ್ಕಾಟಕ', shortEn: 'Cn', shortSa: 'Kark', lord: 'Moon', element: 'Water', tatva: 'Jala', modality: 'Movable', varna: 'Brahmin', vashya: 'Jalachara' },
  { num: 5, en: 'Leo', sa: 'Simha', hi: 'सिंह', kn: 'ಸಿಂಹ', shortEn: 'Le', shortSa: 'Simh', lord: 'Sun', element: 'Fire', tatva: 'Agni', modality: 'Fixed', varna: 'Kshatriya', vashya: 'Vanachara' },
  { num: 6, en: 'Virgo', sa: 'Kanya', hi: 'कन्या', kn: 'ಕನ್ಯಾ', shortEn: 'Vi', shortSa: 'Kany', lord: 'Mercury', element: 'Earth', tatva: 'Prithvi', modality: 'Dual', varna: 'Vaishya', vashya: 'Manav' },
  { num: 7, en: 'Libra', sa: 'Tula', hi: 'तुला', kn: 'ತುಲಾ', shortEn: 'Li', shortSa: 'Tula', lord: 'Venus', element: 'Air', tatva: 'Vayu', modality: 'Movable', varna: 'Shudra', vashya: 'Manav' },
  { num: 8, en: 'Scorpio', sa: 'Vrishchika', hi: 'वृश्चिक', kn: 'ವೃಶ್ಚಿಕ', shortEn: 'Sc', shortSa: 'Vris', lord: 'Mars', element: 'Water', tatva: 'Jala', modality: 'Fixed', varna: 'Brahmin', vashya: 'Keeta' },
  { num: 9, en: 'Sagittarius', sa: 'Dhanu', hi: 'धनु', kn: 'ಧನು', shortEn: 'Sg', shortSa: 'Dhan', lord: 'Jupiter', element: 'Fire', tatva: 'Agni', modality: 'Dual', varna: 'Kshatriya', vashya: 'Manav / Chatushpada' },
  { num: 10, en: 'Capricorn', sa: 'Makara', hi: 'मकर', kn: 'ಮಕರ', shortEn: 'Cp', shortSa: 'Maka', lord: 'Saturn', element: 'Earth', tatva: 'Prithvi', modality: 'Movable', varna: 'Vaishya', vashya: 'Chatushpada / Jalachara' },
  { num: 11, en: 'Aquarius', sa: 'Kumbha', hi: 'कुम्भ', kn: 'ಕುಂಭ', shortEn: 'Aq', shortSa: 'Kumb', lord: 'Saturn', element: 'Air', tatva: 'Vayu', modality: 'Fixed', varna: 'Shudra', vashya: 'Manav' },
  { num: 12, en: 'Pisces', sa: 'Meena', hi: 'मीन', kn: 'ಮೀನ', shortEn: 'Pi', shortSa: 'Meen', lord: 'Jupiter', element: 'Water', tatva: 'Jala', modality: 'Dual', varna: 'Brahmin', vashya: 'Jalachara' },
];

export const GRAHAS = {
  Ascendant: { id: 'Ascendant', en: 'Ascendant', sa: 'Lagna', hi: 'लग्न', kn: 'ಲಗ್ನ', abbrEn: 'Asc', abbrHi: 'लग्न', abbrKn: 'ಲಗ್ನ', color: '#D9431F' },
  Sun: { id: 'Sun', en: 'Sun', sa: 'Surya', hi: 'सूर्य', kn: 'ಸೂರ್ಯ', abbrEn: 'Su', abbrHi: 'सू', abbrKn: 'ಸೂ', color: '#D95414' },
  Moon: { id: 'Moon', en: 'Moon', sa: 'Chandra', hi: 'चंद्र', kn: 'ಚಂದ್ರ', abbrEn: 'Mo', abbrHi: 'चं', abbrKn: 'ಚಂ', color: '#1B5E8A' },
  Mars: { id: 'Mars', en: 'Mars', sa: 'Mangal', hi: 'मंगल', kn: 'ಕುಜ', abbrEn: 'Ma', abbrHi: 'मं', abbrKn: 'ಕು', color: '#C22A2A' },
  Mercury: { id: 'Mercury', en: 'Mercury', sa: 'Budha', hi: 'बुध', kn: 'ಬುಧ', abbrEn: 'Me', abbrHi: 'बु', abbrKn: 'ಬು', color: '#157A54' },
  Jupiter: { id: 'Jupiter', en: 'Jupiter', sa: 'Guru', hi: 'गुरु', kn: 'ಗುರು', abbrEn: 'Ju', abbrHi: 'गु', abbrKn: 'ಗು', color: '#B87200' },
  Venus: { id: 'Venus', en: 'Venus', sa: 'Shukra', hi: 'शुक्र', kn: 'ಶುಕ್ರ', abbrEn: 'Ve', abbrHi: 'शु', abbrKn: 'ಶು', color: '#9E2E6E' },
  Saturn: { id: 'Saturn', en: 'Saturn', sa: 'Shani', hi: 'शनि', kn: 'ಶನಿ', abbrEn: 'Sa', abbrHi: 'श', abbrKn: 'ಶ', color: '#213B6B' },
  Rahu: { id: 'Rahu', en: 'Rahu', sa: 'Rahu', hi: 'राहु', kn: 'ರಾಹು', abbrEn: 'Ra', abbrHi: 'रा', abbrKn: 'ರಾ', color: '#2B5E6B' },
  Ketu: { id: 'Ketu', en: 'Ketu', sa: 'Ketu', hi: 'केतु', kn: 'ಕೇತು', abbrEn: 'Ke', abbrHi: 'के', abbrKn: 'ಕೇ', color: '#7D4D2B' },
};

export const HOUSE_INFO = [
  { num: 1, sa: 'Tanu Bhava', hi: 'तनु भाव', kn: 'ತನು ಭಾವ', title: 'Self & Vitality', themes: 'Body, temperament, appearance, vitality, beginning of life, overall destiny.' },
  { num: 2, sa: 'Dhana Bhava', hi: 'धन भाव', kn: 'ಧನ ಭಾವ', title: 'Wealth & Family', themes: 'Accumulated wealth, speech, early family, food, values, right eye.' },
  { num: 3, sa: 'Sahaja Bhava', hi: 'सहज भाव', kn: 'ಸಹಜ ಭಾವ', title: 'Courage & Siblings', themes: 'Valor, younger siblings, communication, writing, short journeys, skills.' },
  { num: 4, sa: 'Sukha Bhava', hi: 'सुख भाव', kn: 'ಸುಖ ಭಾವ', title: 'Home & Mother', themes: 'Mother, domestic happiness, property, vehicles, foundational education, heart.' },
  { num: 5, sa: 'Putra Bhava', hi: 'पुत्र भाव', kn: 'ಪುತ್ರ ಭಾವ', title: 'Intellect & Progeny', themes: 'Creativity, children, mantra, poorva punya (past merit), speculation, romance.' },
  { num: 6, sa: 'Ari Bhava', hi: 'अरि भाव', kn: 'ಶತ್ರು ಭಾವ', title: 'Service & Health', themes: 'Daily service, competition, enemies, health challenges, debts, maternal uncle.' },
  { num: 7, sa: 'Yuvati Bhava', hi: 'युवति भाव', kn: 'ಕಳತ್ರ ಭಾವ', title: 'Partnership & Marriage', themes: 'Spouse, marriage, business partnerships, contracts, public dealings, travel.' },
  { num: 8, sa: 'Randhra Bhava', hi: 'रन्ध्र भाव', kn: 'ಆಯುಷ್ಯ ಭಾವ', title: 'Longevity & Transformation', themes: 'Longevity, hidden knowledge, occult, inheritance, sudden change, research.' },
  { num: 9, sa: 'Dharma Bhava', hi: 'धर्म भाव', kn: 'ಭಾಗ್ಯ ಭಾವ', title: 'Fortune & Dharma', themes: 'Father, guru, righteousness, higher learning, long pilgrimages, grace & luck.' },
  { num: 10, sa: 'Karma Bhava', hi: 'कर्म भाव', kn: 'ಕರ್ಮ ಭಾವ', title: 'Career & Eminence', themes: 'Profession, reputation, authority, public action, status, life work.' },
  { num: 11, sa: 'Labha Bhava', hi: 'लाभ भाव', kn: 'ಲಾಭ ಭಾವ', title: 'Gains & Aspirations', themes: 'Income, fulfillment of desires, elder siblings, networks, awards, friendships.' },
  { num: 12, sa: 'Vyaya Bhava', hi: 'व्यय भाव', kn: 'ವ್ಯಯ ಭಾವ', title: 'Liberation & Foreign', themes: 'Expenses, moksha (spiritual liberation), sleep, foreign lands, charity, solitude.' },
];

export const NAKSHATRAS = [
  { num: 1, name: 'Ashwini', hi: 'अश्विनी', kn: 'ಅಶ್ವಿನಿ', lord: 'Ketu', yoni: 'Horse', gana: 'Deva', nadi: 'Adi', padas: ['Chu', 'Che', 'Cho', 'La'] },
  { num: 2, name: 'Bharani', hi: 'भरणी', kn: 'ಭರಣಿ', lord: 'Venus', yoni: 'Elephant', gana: 'Manushya', nadi: 'Madhya', padas: ['Li', 'Lu', 'Le', 'Lo'] },
  { num: 3, name: 'Krittika', hi: 'कृत्तिका', kn: 'ಕೃತ್ತಿಕಾ', lord: 'Sun', yoni: 'Sheep', gana: 'Rakshasa', nadi: 'Antya', padas: ['A', 'I', 'U', 'E'] },
  { num: 4, name: 'Rohini', hi: 'रोहिणी', kn: 'ರೋಹಿಣಿ', lord: 'Moon', yoni: 'Serpent', gana: 'Manushya', nadi: 'Antya', padas: ['O', 'Va', 'Vi', 'Vu'] },
  { num: 5, name: 'Mrigashira', hi: 'मृगशिरा', kn: 'ಮೃಗಶಿರ', lord: 'Mars', yoni: 'Serpent', gana: 'Deva', nadi: 'Madhya', padas: ['Ve', 'Vo', 'Ka', 'Ki'] },
  { num: 6, name: 'Ardra', hi: 'आर्द्रा', kn: 'ಆರ್ದ್ರಾ', lord: 'Rahu', yoni: 'Dog', gana: 'Manushya', nadi: 'Adi', padas: ['Ku', 'Gha', 'Ng', 'Chha'] },
  { num: 7, name: 'Punarvasu', hi: 'पुनर्वसु', kn: 'ಪುನರ್ವಸು', lord: 'Jupiter', yoni: 'Cat', gana: 'Deva', nadi: 'Adi', padas: ['Ke', 'Ko', 'Ha', 'Hi'] },
  { num: 8, name: 'Pushya', hi: 'पुष्य', kn: 'ಪುಷ್ಯ', lord: 'Saturn', yoni: 'Sheep', gana: 'Deva', nadi: 'Madhya', padas: ['Hu', 'He', 'Ho', 'Da'] },
  { num: 9, name: 'Ashlesha', hi: 'आश्लेषा', kn: 'ಆಶ್ಲೇಷ', lord: 'Mercury', yoni: 'Cat', gana: 'Rakshasa', nadi: 'Antya', padas: ['Di', 'Du', 'De', 'Do'] },
  { num: 10, name: 'Magha', hi: 'मघा', kn: 'ಮಘ', lord: 'Ketu', yoni: 'Rat', gana: 'Rakshasa', nadi: 'Antya', padas: ['Ma', 'Mi', 'Mu', 'Me'] },
  { num: 11, name: 'Purva Phalguni', hi: 'पूर्व फाल्गुनी', kn: 'ಪೂರ್ವ ಫಲ್ಗುಣಿ', lord: 'Venus', yoni: 'Rat', gana: 'Manushya', nadi: 'Madhya', padas: ['Mo', 'Ta', 'Ti', 'Tu'] },
  { num: 12, name: 'Uttara Phalguni', hi: 'उत्तर फाल्गुनी', kn: 'ಉತ್ತರ ಫಲ್ಗುಣಿ', lord: 'Sun', yoni: 'Cow', gana: 'Manushya', nadi: 'Adi', padas: ['Te', 'To', 'Pa', 'Pi'] },
  { num: 13, name: 'Hasta', hi: 'हस्त', kn: 'ಹಸ್ತ', lord: 'Moon', yoni: 'Buffalo', gana: 'Deva', nadi: 'Adi', padas: ['Pu', 'Sha', 'Na', 'Tha'] },
  { num: 14, name: 'Chitra', hi: 'चित्रा', kn: 'ಚಿತ್ತಾ', lord: 'Mars', yoni: 'Tiger', gana: 'Rakshasa', nadi: 'Madhya', padas: ['Pe', 'Po', 'Ra', 'Ri'] },
  { num: 15, name: 'Swati', hi: 'स्वाती', kn: 'ಸ್ವಾತಿ', lord: 'Rahu', yoni: 'Buffalo', gana: 'Deva', nadi: 'Antya', padas: ['Ru', 'Re', 'Ro', 'Ta'] },
  { num: 16, name: 'Vishakha', hi: 'विशाखा', kn: 'ವಿಶಾಖ', lord: 'Jupiter', yoni: 'Tiger', gana: 'Rakshasa', nadi: 'Antya', padas: ['Ti', 'Tu', 'Te', 'To'] },
  { num: 17, name: 'Anuradha', hi: 'अनुराधा', kn: 'ಅನುರಾಧ', lord: 'Saturn', yoni: 'Deer', gana: 'Deva', nadi: 'Madhya', padas: ['Na', 'Ni', 'Nu', 'Ne'] },
  { num: 18, name: 'Jyeshtha', hi: 'ज्येष्ठा', kn: 'ಜ್ಯೇಷ್ಠ', lord: 'Mercury', yoni: 'Deer', gana: 'Rakshasa', nadi: 'Adi', padas: ['No', 'Ya', 'Yi', 'Yu'] },
  { num: 19, name: 'Mula', hi: 'मूल', kn: 'ಮೂಲ', lord: 'Ketu', yoni: 'Dog', gana: 'Rakshasa', nadi: 'Adi', padas: ['Ye', 'Yo', 'Bha', 'Bhi'] },
  { num: 20, name: 'Purva Ashadha', hi: 'पूर्वाषाढ़ा', kn: 'ಪೂರ್ವಾಷಾಢ', lord: 'Venus', yoni: 'Monkey', gana: 'Manushya', nadi: 'Madhya', padas: ['Bhu', 'Dha', 'Pha', 'Dha'] },
  { num: 21, name: 'Uttara Ashadha', hi: 'उत्तराषाढ़ा', kn: 'ಉತ್ತರಾಷಾಢ', lord: 'Sun', yoni: 'Mongoose', gana: 'Manushya', nadi: 'Antya', padas: ['Bhe', 'Bho', 'Ja', 'Ji'] },
  { num: 22, name: 'Shravana', hi: 'श्रवण', kn: 'ಶ್ರವಣ', lord: 'Moon', yoni: 'Monkey', gana: 'Deva', nadi: 'Antya', padas: ['Ju', 'Je', 'Jo', 'Gha'] },
  { num: 23, name: 'Dhanishta', hi: 'धनिष्ठा', kn: 'ಧನಿಷ್ಠ', lord: 'Mars', yoni: 'Lion', gana: 'Rakshasa', nadi: 'Madhya', padas: ['Ga', 'Gi', 'Gu', 'Ge'] },
  { num: 24, name: 'Shatabhisha', hi: 'शतभिषा', kn: 'ಶತಭಿಷ', lord: 'Rahu', yoni: 'Horse', gana: 'Rakshasa', nadi: 'Adi', padas: ['Go', 'Sa', 'Si', 'Su'] },
  { num: 25, name: 'Purva Bhadrapada', hi: 'पूर्व भाद्रपद', kn: 'ಪೂರ್ವ ಭಾದ್ರಪದ', lord: 'Jupiter', yoni: 'Lion', gana: 'Manushya', nadi: 'Adi', padas: ['Se', 'So', 'Da', 'Di'] },
  { num: 26, name: 'Uttara Bhadrapada', hi: 'उत्तर भाद्रपद', kn: 'ಉತ್ತರ ಭಾದ್ರಪದ', lord: 'Saturn', yoni: 'Cow', gana: 'Manushya', nadi: 'Madhya', padas: ['Du', 'Tha', 'Jha', 'Da'] },
  { num: 27, name: 'Revati', hi: 'रेवती', kn: 'ರೇವತಿ', lord: 'Mercury', yoni: 'Elephant', gana: 'Deva', nadi: 'Antya', padas: ['De', 'Do', 'Cha', 'Chi'] },
];

// Vimshottari Dasha sequence and duration in years (total = 120 years)
export const VIMSHOTTARI_ORDER = [
  { lord: 'Ketu', years: 7 },
  { lord: 'Venus', years: 20 },
  { lord: 'Sun', years: 6 },
  { lord: 'Moon', years: 10 },
  { lord: 'Mars', years: 7 },
  { lord: 'Rahu', years: 18 },
  { lord: 'Jupiter', years: 16 },
  { lord: 'Saturn', years: 19 },
  { lord: 'Mercury', years: 17 },
];

// Classical Planetary Dignities (rashi numbers 1..12)
const DIGNITY_RULES = {
  Sun: { exalt: 1, debil: 7, moola: { sign: 5, start: 0, end: 20 }, own: [5], friends: ['Moon', 'Mars', 'Jupiter'], enemies: ['Venus', 'Saturn'] },
  Moon: { exalt: 2, debil: 8, moola: { sign: 2, start: 3, end: 30 }, own: [4], friends: ['Sun', 'Mercury'], enemies: [] },
  Mars: { exalt: 10, debil: 4, moola: { sign: 1, start: 0, end: 12 }, own: [1, 8], friends: ['Sun', 'Moon', 'Jupiter'], enemies: ['Mercury'] },
  Mercury: { exalt: 6, debil: 12, moola: { sign: 6, start: 15, end: 20 }, own: [3, 6], friends: ['Sun', 'Venus'], enemies: ['Moon'] },
  Jupiter: { exalt: 4, debil: 10, moola: { sign: 9, start: 0, end: 10 }, own: [9, 12], friends: ['Sun', 'Moon', 'Mars'], enemies: ['Mercury', 'Venus'] },
  Venus: { exalt: 12, debil: 6, moola: { sign: 7, start: 0, end: 15 }, own: [2, 7], friends: ['Mercury', 'Saturn'], enemies: ['Sun', 'Moon'] },
  Saturn: { exalt: 7, debil: 1, moola: { sign: 11, start: 0, end: 20 }, own: [10, 11], friends: ['Mercury', 'Venus'], enemies: ['Sun', 'Moon', 'Mars'] },
  Rahu: { exalt: 2, debil: 8, own: [11], friends: ['Venus', 'Saturn', 'Mercury'], enemies: ['Sun', 'Moon', 'Mars'] },
  Ketu: { exalt: 8, debil: 2, own: [8], friends: ['Mars', 'Jupiter', 'Venus'], enemies: ['Sun', 'Moon'] },
};

// Combustion orbs from Sun (Surya Siddhanta / classical Parashara)
const COMBUSTION_ORB = {
  Moon: 12,
  Mars: 17,
  Mercury: { direct: 14, retro: 12 },
  Jupiter: 11,
  Venus: { direct: 10, retro: 8 },
  Saturn: 15,
};

const TITHI_NAMES = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya',
];

const YOGA_NAMES = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda',
  'Sukarma', 'Dhriti', 'Shoola', 'Ganda', 'Vriddhi', 'Dhruva',
  'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyan',
  'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla',
  'Brahma', 'Indra', 'Vaidhriti',
];

const VARA_INFO = [
  { en: 'Sunday', sa: 'Ravivara', hi: 'रविवार', kn: 'ಭಾನುವಾರ', lord: 'Sun' },
  { en: 'Monday', sa: 'Somavara', hi: 'सोमवार', kn: 'ಸೋಮವಾರ', lord: 'Moon' },
  { en: 'Tuesday', sa: 'Mangalavara', hi: 'मंगलवार', kn: 'ಮಂಗಳವಾರ', lord: 'Mars' },
  { en: 'Wednesday', sa: 'Budhavara', hi: 'बुधवार', kn: 'ಬುಧವಾರ', lord: 'Mercury' },
  { en: 'Thursday', sa: 'Guruvara', hi: 'गुरुवार', kn: 'ಗುರುವಾರ', lord: 'Jupiter' },
  { en: 'Friday', sa: 'Shukravara', hi: 'शुक्रवार', kn: 'ಶುಕ್ರವಾರ', lord: 'Venus' },
  { en: 'Saturday', sa: 'Shanivara', hi: 'शनिवार', kn: 'ಶನಿವಾರ', lord: 'Saturn' },
];

/**
 * Determine Rashi (1..12), degree within sign (0..30), Nakshatra, and Pada (1..4) from sidereal longitude.
 */
export function longitudeDetails(siderealLon) {
  const lon = norm360(siderealLon);
  const rashiIdx = Math.floor(lon / 30); // 0..11
  const rashiNum = rashiIdx + 1;
  const degInSign = lon - rashiIdx * 30;

  const nakSpan = 360 / 27; // 13.333333...°
  const nakIdx = Math.floor(lon / nakSpan); // 0..26
  const degInNak = lon - nakIdx * nakSpan;
  const pada = Math.floor(degInNak / (nakSpan / 4)) + 1; // 1..4

  // Exact Parashara Navamsha (D-9): continuous cycle of 9 padas per sign (3°20' each)
  const navamshaIdx = Math.floor(lon / (30 / 9)) % 12;
  const navamshaNum = navamshaIdx + 1;

  // Exact Parashara Dasamsha (D-10): 10 divisions of 3° each
  // Odd signs start from same sign; Even signs start from 9th sign from it
  const d10Part = Math.floor(degInSign / 3); // 0..9
  const d10Start = rashiNum % 2 === 1 ? rashiIdx : (rashiIdx + 8) % 12;
  const dasamshaIdx = (d10Start + d10Part) % 12;
  const dasamshaNum = dasamshaIdx + 1;

  return {
    siderealLon: lon,
    rashiIdx,
    rashiNum,
    rashi: RASHIS[rashiIdx],
    degInSign,
    degFormatted: formatDMS(degInSign),
    degShort: formatSignDM(degInSign),
    nakshatraIdx: nakIdx,
    nakshatra: NAKSHATRAS[nakIdx],
    degInNakshatra: degInNak,
    pada,
    navamshaIdx,
    navamshaNum,
    navamshaRashi: RASHIS[navamshaIdx],
    dasamshaIdx,
    dasamshaNum,
    dasamshaRashi: RASHIS[dasamshaIdx],
  };
}

/**
 * Evaluate classical planetary dignity in Rashi (D-1).
 */
export function evaluateDignity(planetId, rashiNum, degInSign) {
  const rule = DIGNITY_RULES[planetId];
  if (!rule) return { code: 'neutral', label: 'Neutral', symbol: '' };

  if (rashiNum === rule.exalt) {
    return { code: 'exalted', label: 'Exalted (Uchcha)', short: 'Exalted', symbol: '↑' };
  }
  if (rashiNum === rule.debil) {
    return { code: 'debilitated', label: 'Debilitated (Neecha)', short: 'Debilitated', symbol: '↓' };
  }
  if (rule.moola && rashiNum === rule.moola.sign && degInSign >= rule.moola.start && degInSign <= rule.moola.end) {
    return { code: 'moolatrikona', label: 'Moolatrikona', short: 'Moolatrikona', symbol: '★' };
  }
  if (rule.own && rule.own.includes(rashiNum)) {
    return { code: 'own', label: 'Own Sign (Swakshetra)', short: 'Own Sign', symbol: '●' };
  }

  const signLord = RASHIS[rashiNum - 1].lord;
  if (rule.friends && rule.friends.includes(signLord)) {
    return { code: 'friend', label: 'Friendly (Mitra)', short: 'Friendly', symbol: '' };
  }
  if (rule.enemies && rule.enemies.includes(signLord)) {
    return { code: 'enemy', label: 'Enemy (Shatru)', short: 'Enemy', symbol: '' };
  }
  return { code: 'neutral', label: 'Neutral (Sama)', short: 'Neutral', symbol: '' };
}

/**
 * Evaluate planetary combustion (Asta) relative to Sun.
 */
function isCombust(planetId, planetLon, sunLon, isRetrograde) {
  const orbSpec = COMBUSTION_ORB[planetId];
  if (!orbSpec) return false;
  const orb = typeof orbSpec === 'number' ? orbSpec : isRetrograde ? orbSpec.retro : orbSpec.direct;
  let diff = Math.abs(norm360(planetLon) - norm360(sunLon));
  if (diff > 180) diff = 360 - diff;
  return diff <= orb;
}

/**
 * Compute Panchang (Tithi, Vara, Nakshatra, Yoga, Karana) at birth.
 */
export function computePanchang(sunLon, moonLon, year, month, day) {
  const diff = norm360(moonLon - sunLon);
  const tithiIdx = Math.floor(diff / 12); // 0..29
  const tithiProgress = ((diff % 12) / 12) * 100;
  const paksha = tithiIdx < 15 ? 'Shukla Paksha' : 'Krishna Paksha';
  const tithiName = TITHI_NAMES[tithiIdx];

  const sum = norm360(sunLon + moonLon);
  const yogaIdx = Math.floor(sum / (360 / 27));
  const yogaName = YOGA_NAMES[yogaIdx];

  // Karana (half-tithi, 6° each, 0..59)
  const karanaHalf = Math.floor(diff / 6);
  const movableKaranas = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti (Bhadra)'];
  let karanaName;
  if (karanaHalf === 0) karanaName = 'Kimstughna';
  else if (karanaHalf === 57) karanaName = 'Shakuni';
  else if (karanaHalf === 58) karanaName = 'Chatushpada';
  else if (karanaHalf === 59) karanaName = 'Naga';
  else karanaName = movableKaranas[(karanaHalf - 1) % 7];

  // Vara (civil weekday)
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  const vara = VARA_INFO[utcDate.getUTCDay()];

  const moonDetails = longitudeDetails(moonLon);

  return {
    tithi: `${paksha} ${tithiName}`,
    paksha,
    tithiName,
    tithiNumber: (tithiIdx % 15) + 1,
    tithiProgress: Math.round(tithiProgress),
    vara,
    nakshatra: `${moonDetails.nakshatra.name} (Pada ${moonDetails.pada})`,
    nakshatraLord: moonDetails.nakshatra.lord,
    yoga: yogaName,
    karana: karanaName,
  };
}

/**
 * Compute Avakahada Chakra attributes from Moon & Lagna.
 */
export function computeAvakahada(moonPlanet, lagnaRashiNum) {
  const rashi = moonPlanet.rashi;
  const nak = moonPlanet.nakshatra;
  const moonHouse = ((moonPlanet.rashiNum - lagnaRashiNum + 12) % 12) + 1;

  // Traditional Paya based on Moon's house from Lagna
  let paya = 'Iron (Loha)';
  if ([1, 6, 11].includes(moonHouse)) paya = 'Gold (Swarna)';
  else if ([2, 5, 9].includes(moonHouse)) paya = 'Silver (Rajata)';
  else if ([3, 7, 10].includes(moonHouse)) paya = 'Copper (Tamra)';

  return {
    rashi: `${rashi.sa} (${rashi.en})`,
    rashiLord: rashi.lord,
    nakshatra: `${nak.name} — Pada ${moonPlanet.pada}`,
    nakshatraLord: nak.lord,
    namakshar: nak.padas[moonPlanet.pada - 1],
    varna: rashi.varna,
    vashya: rashi.vashya,
    yoni: nak.yoni,
    gana: nak.gana,
    nadi: nak.nadi,
    tatva: `${rashi.tatva} (${rashi.element})`,
    paya,
  };
}

/**
 * Add fractional Julian/tropical years (365.2425 days/year) to a JS Date (UTC ms).
 */
const MS_PER_YEAR = 365.2425 * 86400 * 1000;

function addYearsMs(baseMs, years) {
  return baseMs + years * MS_PER_YEAR;
}

export function formatShortDate(ms) {
  const d = new Date(ms);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${String(d.getUTCDate()).padStart(2, '0')} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/**
 * Compute complete 120-year Vimshottari Mahadasha and nested Antardasha (Bhukti) timeline.
 */
export function computeVimshottariDasha(moonSiderealLon, birthTimestampMs, referenceMs = Date.now()) {
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(norm360(moonSiderealLon) / nakSpan);
  const elapsedFraction = (norm360(moonSiderealLon) - nakIdx * nakSpan) / nakSpan;
  const remainingFraction = 1 - elapsedFraction;

  // Starting dasha lord index in VIMSHOTTARI_ORDER (Ashwini=0 -> Ketu, Bharani=1 -> Venus, ...)
  const startOrderIdx = nakIdx % 9;
  const firstEntry = VIMSHOTTARI_ORDER[startOrderIdx];
  const balanceYears = firstEntry.years * remainingFraction;

  // Theoretical start of the birth Mahadasha (before birth)
  const firstTheoreticalStartMs = addYearsMs(birthTimestampMs, -(firstEntry.years * elapsedFraction));

  const mahadashas = [];
  let cursorMs = firstTheoreticalStartMs;

  for (let i = 0; i < 9; i++) {
    const idx = (startOrderIdx + i) % 9;
    const entry = VIMSHOTTARI_ORDER[idx];
    const mStartMs = i === 0 ? birthTimestampMs : cursorMs;
    const mFullStartMs = cursorMs;
    const mEndMs = addYearsMs(cursorMs, entry.years);

    // Compute 9 Antardashas inside this Mahadasha
    const antardashas = [];
    let aCursorMs = mFullStartMs;
    for (let j = 0; j < 9; j++) {
      const aIdx = (idx + j) % 9;
      const aEntry = VIMSHOTTARI_ORDER[aIdx];
      const aDurationYears = (entry.years * aEntry.years) / 120;
      const aStartMs = aCursorMs;
      const aEndMs = addYearsMs(aCursorMs, aDurationYears);

      // Include Antardashas that end after birth
      if (aEndMs > birthTimestampMs) {
        const clampedStart = Math.max(aStartMs, birthTimestampMs);
        antardashas.push({
          lord: aEntry.lord,
          startMs: clampedStart,
          endMs: aEndMs,
          startLabel: formatShortDate(clampedStart),
          endLabel: formatShortDate(aEndMs),
          isCurrent: referenceMs >= clampedStart && referenceMs < aEndMs,
        });
      }
      aCursorMs = aEndMs;
    }

    const isCurrent = referenceMs >= mStartMs && referenceMs < mEndMs;
    mahadashas.push({
      lord: entry.lord,
      totalYears: entry.years,
      startMs: mStartMs,
      endMs: mEndMs,
      startLabel: formatShortDate(mStartMs),
      endLabel: formatShortDate(mEndMs),
      isCurrent,
      antardashas,
    });

    cursorMs = mEndMs;
  }

  const currentMaha = mahadashas.find((m) => m.isCurrent) || null;
  const currentAntar = currentMaha ? currentMaha.antardashas.find((a) => a.isCurrent) || null : null;

  // Balance at birth broken down into Y / M / D
  const bYears = Math.floor(balanceYears);
  const bMonthsRem = (balanceYears - bYears) * 12;
  const bMonths = Math.floor(bMonthsRem);
  const bDays = Math.round((bMonthsRem - bMonths) * 30);

  return {
    birthLord: firstEntry.lord,
    balanceYears,
    balanceFormatted: `${bYears}y ${bMonths}m ${bDays}d`,
    mahadashas,
    currentMaha,
    currentAntar,
  };
}

/**
 * Evaluate classical Vedic Yogas & Doshas from planetary positions.
 */
export function evaluateYogasAndDoshas(planets, lagnaRashiNum, currentTransitSaturnRashi = null) {
  const byId = Object.fromEntries(planets.map((p) => [p.id, p]));
  const houseFrom = (pRashi, refRashi) => ((pRashi - refRashi + 12) % 12) + 1;
  const kendras = [1, 4, 7, 10];

  const findings = [];

  // 1. Mangal Dosha (Kuja Dosha)
  const mars = byId.Mars;
  const moon = byId.Moon;
  const jupiter = byId.Jupiter;
  const mangalHouses = [1, 2, 4, 7, 8, 12];
  const marsFromLagna = houseFrom(mars.rashiNum, lagnaRashiNum);
  const marsFromMoon = houseFrom(mars.rashiNum, moon.rashiNum);
  const hasFromLagna = mangalHouses.includes(marsFromLagna);
  const hasFromMoon = mangalHouses.includes(marsFromMoon);

  if (hasFromLagna || hasFromMoon) {
    const cancellations = [];
    if (['own', 'exalted', 'moolatrikona'].includes(mars.dignity.code)) {
      cancellations.push(`Mars is strong in ${mars.rashi.sa} (${mars.dignity.short})`);
    }
    const jupAspectHouses = [
      ((jupiter.rashiNum - 1 + 4) % 12) + 1,
      ((jupiter.rashiNum - 1 + 6) % 12) + 1,
      ((jupiter.rashiNum - 1 + 8) % 12) + 1,
    ];
    if (jupiter.rashiNum === mars.rashiNum || jupAspectHouses.includes(mars.rashiNum)) {
      cancellations.push('Benefic Jupiter aspects or conjoins Mars');
    }
    const status = cancellations.length > 0 ? 'mitigated' : 'present';
    findings.push({
      id: 'mangal-dosha',
      name: 'Mangal Dosha (Kuja Dosha)',
      category: 'Dosha',
      status,
      statusLabel: status === 'mitigated' ? 'Present (Mitigated)' : 'Present',
      summary: `Mars occupies House ${marsFromLagna} from Lagna and House ${marsFromMoon} from Moon.`,
      detail:
        cancellations.length > 0
          ? `Classical cancellation factors apply: ${cancellations.join('; ')}.`
          : 'Traditionally evaluated during marriage compatibility (Ashtakoota / Gun Milan).',
    });
  } else {
    findings.push({
      id: 'mangal-dosha',
      name: 'Mangal Dosha (Kuja Dosha)',
      category: 'Dosha',
      status: 'absent',
      statusLabel: 'Not Present',
      summary: `Mars is placed in House ${marsFromLagna} from Lagna and House ${marsFromMoon} from Moon.`,
      detail: 'Chart is free from classical Lagna and Chandra Mangal Dosha.',
    });
  }

  // 2. Kaal Sarp Yoga (all 7 visible planets on one side of Rahu-Ketu axis)
  const rahuLon = byId.Rahu.siderealLon;
  const ketuLon = byId.Ketu.siderealLon;
  const sevenPlanets = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].map((id) => byId[id]);
  const allRahuToKetu = sevenPlanets.every((p) => norm360(p.siderealLon - rahuLon) < 180);
  const allKetuToRahu = sevenPlanets.every((p) => norm360(p.siderealLon - ketuLon) < 180);
  const isKaalSarp = allRahuToKetu || allKetuToRahu;

  findings.push({
    id: 'kaal-sarp',
    name: 'Kaal Sarp Yoga',
    category: 'Dosha',
    status: isKaalSarp ? 'present' : 'absent',
    statusLabel: isKaalSarp ? 'Present' : 'Not Present',
    summary: isKaalSarp
      ? `All seven Grahas are hemmed along the ${byId.Rahu.rashi.sa}–${byId.Ketu.rashi.sa} nodal axis.`
      : 'Planets are distributed on both sides of the Rahu–Ketu axis.',
    detail: isKaalSarp
      ? 'Signifies intense karmic focus and transformative milestones across life cycles.'
      : 'No Kaal Sarp Yoga formation in the natal Rashi chart.',
  });

  // 3. Gajakesari Yoga (Jupiter in Kendra from Moon)
  const jupFromMoon = houseFrom(jupiter.rashiNum, moon.rashiNum);
  if (kendras.includes(jupFromMoon)) {
    findings.push({
      id: 'gajakesari',
      name: 'Gajakesari Yoga',
      category: 'Yoga',
      status: 'auspicious',
      statusLabel: 'Active',
      summary: `Jupiter is in the ${jupFromMoon}${jupFromMoon === 1 ? 'st' : jupFromMoon === 4 ? 'th' : jupFromMoon === 7 ? 'th' : 'th'} house (Kendra) from Moon.`,
      detail: 'Classical yoga conferring wisdom, eloquence, enduring reputation, and resilience.',
    });
  }

  // 4. Budhaditya Yoga (Sun + Mercury conjunction)
  const sun = byId.Sun;
  const mercury = byId.Mercury;
  if (sun.rashiNum === mercury.rashiNum) {
    findings.push({
      id: 'budhaditya',
      name: 'Budhaditya Yoga',
      category: 'Yoga',
      status: 'auspicious',
      statusLabel: mercury.isCombust ? 'Active (Combust)' : 'Active',
      summary: `Sun and Mercury conjoin in ${sun.rashi.sa} (House ${sun.house}).`,
      detail: mercury.isCombust
        ? 'Grants sharp analytical intellect; Mercury is close to the Sun (Asta), moderating outward expression.'
        : 'Strong combination for clarity of intellect, scholarship, and leadership in communication.',
    });
  }

  // 5. Panch Mahapurusha Yogas (Mars, Mercury, Jupiter, Venus, Saturn in own/exalted in Kendra from Lagna)
  const mahapurushaMap = [
    { id: 'Mars', name: 'Ruchaka Mahapurusha Yoga', desc: 'Courage, command, physical vigor, and strategic leadership.' },
    { id: 'Mercury', name: 'Bhadra Mahapurusha Yoga', desc: 'Exceptional intellect, eloquence, business acumen, and diplomacy.' },
    { id: 'Jupiter', name: 'Hamsa Mahapurusha Yoga', desc: 'Righteousness, spiritual wisdom, noble character, and respect.' },
    { id: 'Venus', name: 'Malavya Mahapurusha Yoga', desc: 'Artistic refinement, grace, comfort, and harmonious relationships.' },
    { id: 'Saturn', name: 'Shasha Mahapurusha Yoga', desc: 'Perseverance, institutional authority, discipline, and longevity.' },
  ];
  for (const item of mahapurushaMap) {
    const p = byId[item.id];
    if (kendras.includes(p.house) && ['own', 'exalted', 'moolatrikona'].includes(p.dignity.code)) {
      findings.push({
        id: `mahapurusha-${item.id.toLowerCase()}`,
        name: item.name,
        category: 'Yoga',
        status: 'auspicious',
        statusLabel: 'Active',
        summary: `${p.id} is ${p.dignity.short} in ${p.rashi.sa}, occupying Kendra House ${p.house}.`,
        detail: item.desc,
      });
    }
  }

  // 6. Chandra-Mangal Yoga (Moon & Mars conjunct or in mutual 7th)
  const moonMarsDist = houseFrom(mars.rashiNum, moon.rashiNum);
  if (moonMarsDist === 1 || moonMarsDist === 7) {
    findings.push({
      id: 'chandra-mangal',
      name: 'Chandra-Mangal Yoga',
      category: 'Yoga',
      status: 'auspicious',
      statusLabel: 'Active',
      summary:
        moonMarsDist === 1
          ? `Moon and Mars conjoin in ${moon.rashi.sa} (House ${moon.house}).`
          : `Moon (${moon.rashi.sa}) and Mars (${mars.rashi.sa}) stand in mutual 7th aspect.`,
      detail: 'Associated with enterprise, financial drive, and decisive emotional energy.',
    });
  }

  // 7. Lunar Surroundings: Sunapha / Anapha / Durudhara
  const fivePlanets = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].map((id) => byId[id]);
  const in2ndFromMoon = fivePlanets.filter((p) => houseFrom(p.rashiNum, moon.rashiNum) === 2);
  const in12thFromMoon = fivePlanets.filter((p) => houseFrom(p.rashiNum, moon.rashiNum) === 12);
  if (in2ndFromMoon.length > 0 && in12thFromMoon.length > 0) {
    findings.push({
      id: 'durudhara',
      name: 'Durudhara Yoga',
      category: 'Yoga',
      status: 'auspicious',
      statusLabel: 'Active',
      summary: `Moon is flanked by ${in12thFromMoon.map((p) => p.id).join(', ')} (12th) and ${in2ndFromMoon.map((p) => p.id).join(', ')} (2nd).`,
      detail: 'Supports steady resources, emotional support, and balanced fortune.',
    });
  } else if (in2ndFromMoon.length > 0) {
    findings.push({
      id: 'sunapha',
      name: 'Sunapha Yoga',
      category: 'Yoga',
      status: 'auspicious',
      statusLabel: 'Active',
      summary: `${in2ndFromMoon.map((p) => p.id).join(', ')} placed in the 2nd house from Moon.`,
      detail: 'Indicates self-earned prosperity, intelligence, and dignified standing.',
    });
  } else if (in12thFromMoon.length > 0) {
    findings.push({
      id: 'anapha',
      name: 'Anapha Yoga',
      category: 'Yoga',
      status: 'auspicious',
      statusLabel: 'Active',
      summary: `${in12thFromMoon.map((p) => p.id).join(', ')} placed in the 12th house from Moon.`,
      detail: 'Confers poise, refined taste, self-restraint, and good reputation.',
    });
  }

  // 8. Current Saturn Sade Sati Check
  if (currentTransitSaturnRashi !== null) {
    const satFromNatalMoon = houseFrom(currentTransitSaturnRashi, moon.rashiNum);
    let sadeSatiPhase = null;
    if (satFromNatalMoon === 12) sadeSatiPhase = 'Rising Phase (1st Dhaiya — 12th from Moon)';
    else if (satFromNatalMoon === 1) sadeSatiPhase = 'Peak Phase (2nd Dhaiya — over Natal Moon)';
    else if (satFromNatalMoon === 2) sadeSatiPhase = 'Setting Phase (3rd Dhaiya — 2nd from Moon)';

    findings.push({
      id: 'sade-sati',
      name: 'Current Shani Sade Sati',
      category: 'Transit',
      status: sadeSatiPhase ? 'present' : 'absent',
      statusLabel: sadeSatiPhase ? 'Active Now' : 'Not Active',
      summary: sadeSatiPhase
        ? `Transiting Saturn in ${RASHIS[currentTransitSaturnRashi - 1].sa} is in ${sadeSatiPhase}.`
        : `Transiting Saturn in ${RASHIS[currentTransitSaturnRashi - 1].sa} is ${satFromNatalMoon} houses from Natal Moon (${moon.rashi.sa}).`,
      detail: sadeSatiPhase
        ? 'A 7.5-year period of karmic maturity, discipline, and structural restructuring.'
        : 'You are currently outside the 7.5-year Sade Sati cycle.',
    });
  }

  return findings;
}

/**
 * Build a complete Janam Kundli data bundle from birth parameters.
 */
export function generateJanamKundli(birthInput, referenceDate = new Date()) {
  const raw = computeSiderealChart(birthInput);
  const ascDetails = longitudeDetails(raw.ascendant.siderealLon);
  const lagnaRashiNum = ascDetails.rashiNum;

  const sunRaw = raw.planets.find((p) => p.id === 'Sun');

  const planets = raw.planets.map((p) => {
    const details = longitudeDetails(p.siderealLon);
    const house = ((details.rashiNum - lagnaRashiNum + 12) % 12) + 1;
    const dignity = evaluateDignity(p.id, details.rashiNum, details.degInSign);
    const combust = isCombust(p.id, p.siderealLon, sunRaw.siderealLon, p.isRetrograde);

    return {
      ...GRAHAS[p.id],
      tropicalLon: p.tropicalLon,
      siderealLon: p.siderealLon,
      speed: p.speed,
      isRetrograde: p.isRetrograde,
      isCombust: combust,
      ...details,
      house,
      dignity,
    };
  });

  const ascendant = {
    ...GRAHAS.Ascendant,
    tropicalLon: raw.ascendant.tropicalLon,
    siderealLon: raw.ascendant.siderealLon,
    ...ascDetails,
    house: 1,
    isRetrograde: false,
    isCombust: false,
    dignity: { code: 'neutral', label: 'Lagna', short: 'Lagna', symbol: '' },
  };

  const moon = planets.find((p) => p.id === 'Moon');
  const sun = planets.find((p) => p.id === 'Sun');

  // Compute UTC timestamp of birth for Vimshottari Dasha calendar dates
  const birthUtcMs =
    Date.UTC(
      birthInput.year,
      birthInput.month - 1,
      birthInput.day,
      birthInput.hour || 0,
      birthInput.minute || 0,
      birthInput.second || 0
    ) -
    (birthInput.tzOffset || 0) * 3600 * 1000;

  const dasha = computeVimshottariDasha(moon.siderealLon, birthUtcMs, referenceDate.getTime());
  const panchang = computePanchang(
    sun.siderealLon,
    moon.siderealLon,
    birthInput.year,
    birthInput.month,
    birthInput.day
  );
  const avakahada = computeAvakahada(moon, lagnaRashiNum);

  // Compute current transiting Saturn for Sade Sati status
  const transitNow = computeSiderealChart({
    year: referenceDate.getUTCFullYear(),
    month: referenceDate.getUTCMonth() + 1,
    day: referenceDate.getUTCDate(),
    hour: referenceDate.getUTCHours(),
    minute: referenceDate.getUTCMinutes(),
    second: 0,
    tzOffset: 0,
    lat: birthInput.lat,
    lon: birthInput.lon,
    ayanamsha: birthInput.ayanamsha || 'lahiri',
  });
  const transitSaturn = transitNow.planets.find((p) => p.id === 'Saturn');
  const transitSaturnRashi = longitudeDetails(transitSaturn.siderealLon).rashiNum;

  const yogas = evaluateYogasAndDoshas(planets, lagnaRashiNum, transitSaturnRashi);

  // Build standardized chart objects for D-1 (Lagna), D-9 (Navamsha), Chandra (Moon), and D-10 (Dasamsha)
  const buildVargaChart = (id, titleEn, titleHi, titleKn, lagnaNum, getRashiNum) => {
    const placements = planets.map((p) => {
      const rNum = getRashiNum(p);
      return {
        ...p,
        chartRashiNum: rNum,
        chartHouse: ((rNum - lagnaNum + 12) % 12) + 1,
      };
    });
    return {
      id,
      titleEn,
      titleHi,
      titleKn,
      lagnaRashiNum: lagnaNum,
      lagnaRashi: RASHIS[lagnaNum - 1],
      placements,
    };
  };

  const charts = {
    d1: buildVargaChart('d1', 'Lagna / Rashi (D-1)', 'लग्न कुण्डली (D-1)', 'ಲಗ್ನ ಕುಂಡಲಿ (D-1)', lagnaRashiNum, (p) => p.rashiNum),
    d9: buildVargaChart('d9', 'Navamsha (D-9)', 'नवांश कुण्डली (D-9)', 'ನವಾಂಶ ಕುಂಡಲಿ (D-9)', ascendant.navamshaNum, (p) => p.navamshaNum),
    chandra: buildVargaChart('chandra', 'Chandra Kundli (Moon)', 'चंद्र कुण्डली', 'ಚಂದ್ರ ಕುಂಡಲಿ', moon.rashiNum, (p) => p.rashiNum),
    d10: buildVargaChart('d10', 'Dasamsha (D-10)', 'दशांश कुण्डली (D-10)', 'ದಶಾಂಶ ಕುಂಡಲಿ (D-10)', ascendant.dasamshaNum, (p) => p.dasamshaNum),
  };

  return {
    meta: {
      name: birthInput.name || 'Native',
      place: birthInput.place || 'New Delhi, India',
      year: birthInput.year,
      month: birthInput.month,
      day: birthInput.day,
      hour: birthInput.hour,
      minute: birthInput.minute,
      second: birthInput.second || 0,
      tzOffset: birthInput.tzOffset,
      lat: birthInput.lat,
      lon: birthInput.lon,
      ayanamshaSystem: raw.ayanamshaSystem,
      ayanamshaDeg: raw.ayanamshaDeg,
      ayanamshaFormatted: formatDMS(raw.ayanamshaDeg),
      nodeType: raw.nodeType,
      jdUT: raw.jdUT,
    },
    ascendant,
    planets,
    charts,
    panchang,
    avakahada,
    dasha,
    yogas,
  };
}
