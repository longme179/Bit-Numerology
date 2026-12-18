<div align="center">

<img src="./docs/images/logo-magic8.png" alt="Bit-Numerology Logo" width="112" height="112" />

# Bit-Numerology

**A free, privacy-first, Stardew Valley-inspired 3-system Numerology Web App**  
*David A. Phillips • Modern Pythagorean (Decoz / Goodwin) • Ancient Chaldean & Lo Shu Grid*

[![Live Demo](https://img.shields.io/badge/Live_Demo-bit--numerology.longme.workers.dev-FA9305?style=for-the-badge)](https://bit-numerology.longme.workers.dev/)

<br />

<img src="./docs/images/demo-home.png" alt="Bit-Numerology Home — 3-School Selector & Vietnamese Profile Form" width="100%" />

*Main interface with 3-school selector, Vietnamese name & pixel date picker form, and theme switcher (Day / Dusk / Starlit Night).*

<br />

<img src="./docs/images/demo-results.png" alt="Bit-Numerology Results Dashboard — Multi-Tab Reading & Transparent Step-by-Step Math" width="100%" />

*Interactive results dashboard featuring core & secondary metrics, pixel SVG charts, 3-system comparison, AI prompt workshop, and PNG/PDF export.*

</div>

---

## Why Bit-Numerology?

Most online numerology sites lock readings behind paywalls, push a single school of thought, store personal birth data on remote servers, or miscalculate Vietnamese names.

**Bit-Numerology** is built to be open, objective, and transparent:

- **100% Client-Side & Privacy-First:** Every calculation, SVG chart, PNG character card, AI prompt, and A4 PDF printout runs directly in your browser in `<1ms`. Your name and birth date **never leave your device**.
- **Objective 3-System Comparison:** Computes **David A. Phillips**, **Modern Pythagorean**, and **Ancient Chaldean** independently—then shows a side-by-side comparison explaining *why* different traditions produce different numbers for the same person.
- **Built Properly for Vietnamese Names:** Explicitly separates `[Family & Middle Name]` and `[Given Name]` (so Western *First Name* formulas like **Rational Thought** accurately read Vietnamese given names at the end), handles full Unicode Vietnamese normalization (`Ă/Â → A`, `Đ → D`, `Ê → E`, `Ô/Ơ → O`, `Ư → U`), and implements all **8 Hans Decoz context rules for the letter `Y`** (plus a `Strict A/E/I/O/U` toggle).
- **Cozy Pixel-Art UI with Full Vietnamese Fonts:** Powered by [`stardew-ui`](https://github.com/longme179/longme-s-pixelart-framework) with crisp 9-slice wooden/parchment panels, 3 time-of-day themes (`Day`, `Dusk`, `Starlit Night`), a custom pixel Date Picker, and 4 bundled SIL OFL 1.1 pixel fonts covering all `134/134` Vietnamese accented characters.

---

## Key Features

### 1. Three Complete Numerology Engines

| System | Core Numbers & Charts | Key Rules Verified |
| :--- | :--- | :--- |
| **System 1: David A. Phillips** *(Popular in Vietnam)* | Ruling Number (`2–11`, `22/4`), Birth / Name / Combined **3×3 Grids**, **8 Arrows of Strength**, **7 Arrows of Weakness**, **4 Isolated Numbers** (`1, 3, 7, 9`), **4 Pyramid Peaks**, Personal Year/Month/Day | Keeps `10`, `11`, `22/4`; reduces `33 → 6`; Peak 1 age uses single-digit base `36 - RN_base` (`10 → 35`, `11 → 34`, `22/4 → 32`). |
| **System 2: Modern Pythagorean** *(Decoz / Goodwin)* | **5 Core Numbers** (3-step Life Path, Expression, Soul Urge, Personality, Birthday), **7 Secondary Numbers** (Maturity, Balance, Rational Thought, Hidden Passion, Karmic Lessons, Subconscious Self, Bridges), **Karmic Debts** (`13/4`, `14/5`, `16/7`, `19/1`), 3 Period Cycles, 4 Pinnacles, 4 Challenges (`0–8`), 9-Year Wave | Keeps Master Numbers `11, 22, 33`; detects `19/1` across `19 → 10 → 1`; toggles `Y` between Hans Decoz 8 rules and Strict mode. |
| **System 3: Ancient Chaldean** *(Cheiro 1926)* | Psychic Number (*Mulank*), Destiny Number (*Bhagyank*), **9 Planetary Rulers** (Western & Vedic), **43 Compound Numbers (`10–52`)** via both **Cheiro** (per-word) & **Linda Goodman** (direct sum), **Lo Shu Grid** (`4-9-2 / 3-5-7 / 8-1-6`) with Golden & Silver Yog diagonals | Authentic `1–8` sound-vibration table (9 is sacred/unassigned); uses Name-in-Use / Nickname by default; handles totals `> 52` cleanly. |

### 2. Interactive Tools
- **Transparent Step-by-Step Math (`Soi phép tính`):** Click any metric card to inspect the exact calculation steps and color-coded letter chips (highlighting `Y` as vowel vs. consonant).
- **4 Deep AI Prompt Workshop:** Auto-populates all verified numbers across all 3 systems into 4 structured Vietnamese prompts (*Cross-Synthesis*, *Career & Finance*, *Healing & Growth*, *12-Month Plan*) with a *"DO NOT recalculate"* guardrail, an optional personal question box, 1-click copy, and quick links to ChatGPT, Gemini, and Claude.
- **Shareable RPG Stat Card (PNG):** Client-side HTML Canvas generator (`9:16` Story or `1:1` Square) with a **"Hide Real Name / Nickname Only"** privacy toggle.
- **A4 Print / PDF Booklet (`@media print`):** Light ink-saving parchment layout embedding crisp SVG charts and all 4 AI prompts.
- **RPG Save Slots (`localStorage`) & URL Query Sharing:** Store up to 8 profiles locally or share any reading via URL (`?sys=...&fm=...&gn=...&dob=...`) with zero backend database.

---

## Quick Start

### Prerequisites
- **Node.js** `>= 20` and `npm`

### Run Locally
```bash
git clone https://github.com/longme179/Bit-Numerology.git
cd Bit-Numerology
npm install
npm run dev
```
Open the local URL printed by Vite (typically `http://localhost:5173`).

### Available Scripts
| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite hot-reload dev server |
| `npm test` | Run all Vitest unit tests (`tests/engines.test.ts`) |
| `npm run build` | Type-check (`tsc --noEmit`) and build production bundle into `dist/` |
| `npm run preview` | Preview the built `dist/` folder locally |

---

## Project Structure

```text
Bit-Numerology/
├── index.html                           # Main SPA shell & modals
├── wrangler.jsonc                       # Cloudflare Workers Static Assets config
├── public/                              # Static assets (logo, favicon, icons, themes, QR)
├── src/
│   ├── config/site-config.ts            # Site metadata & Donate config
│   ├── engines/                         # Pure TypeScript engines (zero DOM dependencies)
│   │   ├── normalizer.ts                # Vietnamese normalization + 8 Hans Decoz Y rules
│   │   ├── phillips.ts                  # David A. Phillips engine
│   │   ├── modern.ts                    # Modern Pythagorean engine
│   │   ├── chaldean.ts                  # Chaldean (Cheiro/Goodman) + Lo Shu Grid engine
│   │   └── compare.ts                   # Cross-system diff & explanation engine
│   ├── content/                         # Vietnamese interpretations, 43 Compounds, 4 AI Prompts
│   ├── charts/pixel-charts.ts           # Crisp inline SVG charts & pixel number icons
│   ├── ui/                              # Pixel Date Picker, PNG Card, Save Slots, URL Share
│   ├── styles/                          # Theme styles, responsive app CSS, A4 print CSS
│   └── vendor/stardew-ui/               # UI framework CSS, 9-slice frames & SIL OFL fonts
└── tests/engines.test.ts                # Golden Vitest test suite
```

---

## Testing

All formulas are verified against classic reference examples (`CHEIRO`, `1990-08-12`, `1983-11-22`, `1995-08-14`, `2009-09-02`, `Jimmy Carter`, Chaldean totals `> 52`, and Vietnamese names with `Đ` and `Y`):

```bash
npm test
```

---

## UI Framework Credit

Built with [**longme-s-pixelart-framework (`stardew-ui`)**](https://github.com/longme179/longme-s-pixelart-framework) for 9-slice wooden/parchment containers, stepped pixel corners, and Vietnamese-verified SIL OFL 1.1 pixel fonts (`Handjet`, `VT323`, `ArkPixel`, `Tiny5`).

---

## Sources & Scientific Disclaimer

Numerology in **Bit-Numerology** is presented strictly as a **cultural, symbolic, and self-reflection tool**—never as fortune-telling or a substitute for medical, legal, or financial advice. Formula specifications are cross-checked against primary numerology texts (*Cheiro's Book of Numbers* 1926, L. Dow Balliett 1908, David A. Phillips, Matthew Oliver Goodwin, Hans Decoz) alongside critical academic references (Carl Huffman, *Stanford Encyclopedia of Philosophy*; Jeremy Genovese 2017). Full research notes are available in [`tai_lieu_nghien_cuu_va_cong_thuc_than_so_hoc_chuan.md`](./tai_lieu_nghien_cuu_va_cong_thuc_than_so_hoc_chuan.md).
