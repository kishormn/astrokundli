# AstroKundli

A Vedic astrology (Jyotish Shastra) web application that computes and renders accurate **Janam Kundli** birth charts in both **North Indian (Parashari Diamond)** and **South Indian (Fixed-Sign Square)** styles — along with classical birth chart analysis and multi-year future predictions — running 100% locally in the browser with zero backend required.

## Features

- **North Indian & South Indian Interactive SVG Charts**: View side-by-side or individually, with synchronized hover/click house & sign inspection, English & Devanagari (`हिन्दी`) notation, degree display toggle, standalone **SVG** / high-DPI **PNG** downloads, and print/PDF styling.
- **Divisional Charts (Vargas)**: Lagna / Rashi (D-1), Navamsha (D-9), Chandra Kundli (Moon Chart), and Dasamsha (D-10).
- **Classical Birth Chart Analysis** (*Brihat Parashara Hora Shastra Vol. I* & *Varahamihira's Brihat Jataka*):
  - **BPHS Ch. 34**: Lagna-specific Functional Benefics, Malefics, Yogakarakas, and Marakas.
  - **BPHS Ch. 24, 26, 27 & 45**: Bhava Lord placements, full Graha Drishti aspects (including Mars 4/8, Jupiter 5/9, Saturn 3/10), Dig Bala directional strength, Baladi Avasthas (odd/even sign reversal), and Jagradadi Avasthas.
  - **BPHS Ch. 29 & 32**: Arudha Lagna (with 1st/7th exception) and 7 Chara Karakas (Atmakaraka, Amatyakaraka, Darakaraka).
  - **Brihat Jataka Ch. 9 & 10**: Exact **337-Bindu Sarvashtakavarga & Bhinnashtakavarga** house scoring and **Karmajiva** livelihood analysis (10th lord's Navamsha dispositor).
- **Future Predictions Engine**:
  - Current Vimshottari Mahadasha / Antardasha narrative with mutual Dasha-lord geometry (Trine, Kendra, Shadashtaka 6/8, Dwirdwadasha 2/12).
  - Live Sidereal Transits (**Gochara**) of Jupiter, Saturn, Rahu, and Ketu from Natal Moon weighted by Ashtakavarga Bindus.
  - **5-Year Future Forecast Roadmap** combining upcoming Dasha shifts with real ephemeris Jupiter & Saturn transits.
- **Panchang, Avakahada, Yogas & Doshas**: Tithi, Vara, Nakshatra, Yoga, Karana, Avakahada Chakra, Parashari Raja Yogas, Dhana Yogas, Vipareeta Raja Yoga, Vargottama, Mangal Dosha (with cancellation checks), Kaal Sarp, Gajakesari, Budhaditya, Panch Mahapurusha, and current Shani Sade Sati.

## Hosting on GitHub Pages

Because AstroKundli uses pure static HTML, Vanilla CSS, and ES Modules with **no build step and no server/database**, it can be hosted directly on **GitHub Pages** for free:

1. Push the repository to `kishormn/astrokundli` (`main` branch).
2. In GitHub → **Settings → Pages**, set **Source** to **Deploy from a branch**, select `main` and `/ (root)`, and save.
3. The live site will be served at `https://kishormn.github.io/astrokundli/`.

## Local Development & Tests

```bash
npm run dev   # Start local dev server
npm test      # Verify ephemeris, India 1947 benchmark, SVG charts, and 337-Bindu Ashtakavarga
```
