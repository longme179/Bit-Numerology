<div align="center">

<img src="./docs/images/logo-magic8.png" alt="Bit-Numerology 8-bit Magic 8-Ball Logo" width="128" height="128" />

# Bit-Numerology

**A free, privacy-first, Stardew Valley-inspired 3-system Numerology Web App**  
*David A. Phillips • Modern Pythagorean (Decoz / Goodwin) • Ancient Chaldean & Lo Shu Grid*

[![Live Demo](https://img.shields.io/badge/Live_Demo-bit--numerology.longme.workers.dev-FA9305?style=for-the-badge)](https://bit-numerology.longme.workers.dev/)
[![Zero Server](https://img.shields.io/badge/Server_Cost-$0_Static_SPA-528B2E?style=for-the-badge)](#privacy--zero-server-architecture)
[![Vitest](https://img.shields.io/badge/Tests-23%2F23_Passing-4877BA?style=for-the-badge)](#testing)
[![License](https://img.shields.io/badge/Pixel_Art-100%25_Original-B14E05?style=for-the-badge)](#aesthetic--pixel-art-framework)

<br />

<img src="./docs/images/themes-preview.png" alt="Bit-Numerology 3 Scenic Pixel-Art Themes: Day, Dusk, and Starlit Night" width="100%" />

*Three deterministic 16-bit Bayer-dithered scenic pixel backgrounds (**Day**, **Dusk**, and **Starlit Night**) paired with crisp 9-slice wooden & parchment UI panels.*

</div>

---

## Why Bit-Numerology?

Most online numerology sites lock reports behind paywalls, push a single school of thought, collect personal names & birth dates on remote databases, or miscalculate Vietnamese names.

**Bit-Numerology** takes the opposite approach:

- **100% Client-Side & Privacy-First:** Every calculation, SVG chart, PNG character card, AI prompt, and A4 PDF printout runs directly inside your browser in `<1ms`. Your name and birth date **never leave your device**.
- **Objective 3-System Comparison:** Computes **David A. Phillips**, **Modern Pythagorean**, and **Ancient Chaldean** independently—then shows a side-by-side comparison explaining *why* different traditions produce different numbers for the same person.
- **Built Properly for Vietnamese Names:** Explicitly separates `[Family & Middle Name]` and `[Given Name]` (so Western *First Name* formulas like **Rational Thought** accurately read Vietnamese given names at the end), handles full Unicode Vietnamese normalization (`Ă/Â → A`, `Đ → D`, `Ê → E`, `Ô/Ơ → O`, `Ư → U`), and implements all **8 Hans Decoz context rules for the letter `Y`** (plus a `Strict A/E/I/O/U` toggle).
- **100% Original Pixel-Art UI & Vietnamese Fonts:** Built on top of [`stardew-ui`](https://github.com/longme179/longme-s-pixelart-framework) with integer-scaled 9-slice frames (`image-rendering: pixelated`), zero smooth `border-radius`, custom pixel Date Picker, 13 original pixel-art number relics, and 4 verified SIL OFL 1.1 pixel fonts covering all `134/134` Vietnamese accented characters.

---

## Key Features

### 1. Three Complete Numerology Engines (Zero Cross-Contamination)

| System | Core Numbers & Charts | Key Rules Verified |
| :--- | :--- | :--- |
| **System 1: David A. Phillips** *(Popular in Vietnam)* | Ruling Number (`2–11`, `22/4`), Birth / Name / Combined **3×3 Grids**, **8 Arrows of Strength**, **7 Arrows of Weakness**, **4 Isolated Numbers** (`1, 3, 7, 9`), **4 Pyramid Peaks**, Personal Year/Month/Day | Keeps `10`, `11`, `22/4`; reduces `33 → 6`; Peak 1 age uses single-digit base `36 - RN_base` (`10 → 35`, `11 → 34`, `22/4 → 32`). |
| **System 2: Modern Pythagorean** *(Decoz / Goodwin)* | **5 Core Numbers** (3-step Life Path, Expression, Soul Urge, Personality, Birthday), **7 Secondary Numbers** (Maturity, Balance, Rational Thought, Hidden Passion, Karmic Lessons, Subconscious Self, Bridges), **Karmic Debts** (`13/4`, `14/5`, `16/7`, `19/1`), 3 Period Cycles, 4 Pinnacles, 4 Challenges (`0–8`), 9-Year Wave | Keeps Master Numbers `11, 22, 33`; detects `19/1` across `19 → 10 → 1`; toggles `Y` between Hans Decoz 8 rules and Strict mode. |
| **System 3: Ancient Chaldean** *(Cheiro 1926)* | Psychic Number (*Mulank*), Destiny Number (*Bhagyank*), **9 Planetary Rulers** (Western & Vedic), **43 Compound Numbers (`10–52`)** via both **Cheiro** (per-word) & **Linda Goodman** (direct sum), **Lo Shu Grid** (`4-9-2 / 3-5-7 / 8-1-6`) with Golden & Silver Yog diagonals | Authentic `1–8` sound-vibration table (9 is sacred/unassigned); uses Name-in-Use / Nickname by default; handles totals `> 52` cleanly. |

### 2. Interactive Tools & Zero-Server Extras
- **Transparent Step-by-Step Math (`Soi phép tính`):** Click any metric card to inspect the exact addition steps and color-coded letter chips (highlighting `Y` as vowel vs. consonant).
- **4 Deep AI Prompt Workshop:** Auto-populates all verified numbers across all 3 systems into 4 structured Vietnamese prompts (*Cross-Synthesis*, *Career & Finance*, *Healing & Growth*, *12-Month Plan*) with a strict *"DO NOT recalculate"* guardrail, an optional personal question box, 1-click copy, and quick links to ChatGPT, Gemini, and Claude.
- **Shareable RPG Stat Card (PNG):** Client-side HTML Canvas generator (`9:16` Story or `1:1` Square) with a **"Hide Real Name / Nickname Only"** privacy toggle and auto-fitting Vietnamese typography.
- **A4 Print / PDF Booklet (`@media print`):** Light ink-saving parchment layout embedding crisp SVG charts and all 4 AI prompts.
- **RPG Save Slots (`localStorage`) & URL Query Sharing:** Store up to 8 profiles locally or share any reading via URL (`?sys=...&fm=...&gn=...&dob=...`) with zero backend database.
- **Stardew-Style Pixel Date Picker & Static QR Donate Popup:** Custom 9-slice Vietnamese calendar (`DD/MM/YYYY`) and an unobtrusive bottom-right action stack (`Mã nguồn` + `Mời cà phê`).

---

## Quick Start (Local Development)

### Prerequisites
- **Node.js** `>= 20` and `npm`
- *(Optional)* **Python 3 + Pillow** only if you want to regenerate the procedural pixel-art scenic backgrounds or icons.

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
| `python3 scripts/generate_scenic_bgs.py` | Regenerate the 3 scenic pixel-art backgrounds, Magic 8-Ball logo, and GitHub 8-bit icon |

---

## Project Structure

```text
Bit-Numerology/
├── index.html                           # Main SPA shell & modals
├── wrangler.jsonc                       # Cloudflare Workers Static Assets config
├── public/
│   ├── favicon.png / logo-magic8.png    # Original 8-bit Magic 8-Ball logo
│   ├── icon-github.png                  # Original 8-bit GitHub Octocat icon
│   ├── bg-day.png / bg-dusk.png / bg-night.png  # 480x270 shader-graded Stardew scenic backgrounds
│   └── donate-qr.png                    # Pixel-art framed static VietQR
├── scripts/
│   └── generate_scenic_bgs.py           # Deterministic Python/Pillow pixel-art generator
├── src/
│   ├── config/site-config.ts            # Single config file for URL & Donate details
│   ├── engines/                         # Pure TypeScript engines (zero DOM dependencies)
│   │   ├── normalizer.ts                # Vietnamese normalization + 8 Hans Decoz Y rules
│   │   ├── phillips.ts                  # David A. Phillips engine
│   │   ├── modern.ts                    # Modern Pythagorean engine
│   │   ├── chaldean.ts                  # Chaldean (Cheiro/Goodman) + Lo Shu Grid engine
│   │   └── compare.ts                   # Cross-system diff & explanation engine
│   ├── content/                         # Vietnamese interpretations, 43 Compounds, 4 AI Prompts
│   ├── charts/pixel-charts.ts           # Crisp inline SVG charts & 13 pixel-art relics
│   ├── ui/                              # Pixel Date Picker, PNG Card, Save Slots, URL Share
│   ├── styles/                          # 3 scenic themes, responsive app CSS, A4 print CSS
│   └── vendor/stardew-ui/               # Vendored 9-slice CSS, 30 sprites, 4 SIL OFL fonts
└── tests/engines.test.ts                # 23 golden Vitest test groups
```

---

## Customization & One-Click Deployment

### Customize Site & Donate Info
Edit a single file — [`src/config/site-config.ts`](./src/config/site-config.ts) — to update your site URL, bank name, account number, and replace `public/donate-qr.png` with your own QR code image.

### Deploy Free ($0/month) on Cloudflare Workers / Pages
This repository ships with [`wrangler.jsonc`](./wrangler.jsonc) pre-configured for **Cloudflare Workers (Static Assets)**:
1. Connect `Bit-Numerology` in the Cloudflare Dashboard (**Workers & Pages → Create**).
2. Set **Build command** to `npm run build` and **Deploy command** to `npx wrangler deploy` (or on classic Cloudflare Pages: build command `npm run build`, output directory `dist`).
3. Every push to `main` automatically builds and deploys globally with free HTTPS.

---

## Testing

All formulas are verified against classic reference examples (`CHEIRO`, `1990-08-12`, `1983-11-22`, `1995-08-14`, `2009-09-02`, `Jimmy Carter`, Chaldean totals `> 52`, and Vietnamese names with `Đ` and `Y`):

```bash
npm test
```

---

## Aesthetic & Pixel-Art Framework

The 9-slice wooden frames, parchment cards, sunken slots, stepped pixel corners, and 4 Vietnamese-verified SIL OFL 1.1 pixel fonts (`Handjet`, `VT323`, `ArkPixel`, `Tiny5`) are powered by [**longme-s-pixelart-framework (`stardew-ui`)**](https://github.com/longme179/longme-s-pixelart-framework). Every UI sprite, icon, and scenic landscape in this repository is 100% original pixel art—zero copyrighted game assets are used.

---

## Sources & Scientific Disclaimer

Numerology in **Bit-Numerology** is presented strictly as a **cultural, symbolic, and self-reflection tool**—never as fortune-telling or a substitute for medical, legal, or financial advice. Formula specifications are cross-checked against primary numerology texts (*Cheiro's Book of Numbers* 1926, L. Dow Balliett 1908, David A. Phillips, Matthew Oliver Goodwin, Hans Decoz) alongside critical academic references (Carl Huffman, *Stanford Encyclopedia of Philosophy*; Jeremy Genovese 2017). Full research notes are available in [`tai_lieu_nghien_cuu_va_cong_thuc_than_so_hoc_chuan.md`](./tai_lieu_nghien_cuu_va_cong_thuc_than_so_hoc_chuan.md).
