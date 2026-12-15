<!-- README.md: Project documentation, 3-layer architecture, and Live Server / GitHub Pages run steps -->
# Cyber Security Awareness Platform for Phishing, Digital Arrest Scams, and Malicious Applications

A lightweight, offline-ready client-side web application (**CyberGuard India**) built with plain HTML, CSS, and ES modules (`<script type="module">`) to help students and first-time internet users in India recognize phishing messages, digital arrest scams, and malicious apps.

> **College Project Details**
> - **Institution:** Anjuman Institute of Technology and Management, Bhatkal — Department of Computer Science and Engineering
> - **Course:** Project Work-1 (Phase-1)
> - **Team:** Tansir Ahmed Kashimji (`2AB25CI089`), Raakin (`2AB25CI077`), Eissa Anish (`2AB25CI027`), Areeb Shabandari (`2AB25CI013`), Abdullah Siddique (`2AB25CI006`)
> - **Guidance:** Mr. Chinmay, Lecturer

---

## How to Run Locally (VS Code Live Server) & Demo (GitHub Pages)

Because this app uses ES modules (`<script type="module">`) and a Service Worker (`service-worker.js`), browsers block them when opened via `file://`. Always run over HTTP/HTTPS:

### Local Development (VS Code Live Server)
1. Open this project folder in **VS Code**.
2. Install the **Live Server** extension (`ritwickdey.LiveServer`).
3. Open `index.html` and click **Go Live** (bottom-right status bar), then view `http://127.0.0.1:5500/index.html`.
   *(Alternative CLI static server: run `npx serve .` or `python -m http.server 8000` and open `http://localhost:8000/index.html`.)*

### Final Public Demo (GitHub Pages)
1. Push the repository to GitHub (`.nojekyll` is already included at root).
2. Open repository **Settings -> Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, branch `main` (root `/`), and save.

---

## 3-Layer Folder Structure

- **Root Pages & PWA:** `index.html`, `learn.html`, `quiz.html`, `simulator.html`, `glossary.html`, `emergency.html`, `report.html`, `app-check.html`, `tips.html`, `how-it-works.html`, `evaluation.html`, `sources.html`, `awareness.html`, `help.html`, `test.html`, `manifest.json`, `service-worker.js`
- **Offline Vendor (`/vendor/`):** Local Tesseract.js ESM runtime, worker, WASM cores, and `eng.traineddata.gz` (loaded lazily only when Screenshot OCR mode runs).
- **Stylesheets (`/css/`):** `style.css`, `animations.css`, `dark.css`, `print.css`
- **DATA LAYER (`/js/data/`):** `rules.js`, `scamTypes.js`, `samples.js`, `quizData.js`, `simulatorData.js`, `glossary.js`, `caseStudies.js`, `sources.js`, `appChecklistData.js`, `testCases.js`, and `i18n/{en,kn,hi}.js`
- **CORE LOGIC LAYER (`/js/core/`):** `analyzer.js`, `textRules.js`, `urlParser.js`, `scoring.js`, `scamType.js`, `highlighter.js`, `multiMessage.js`, `evaluator.js`
- **FEATURE LAYER (`/js/features/`):** `ocr.js`, `quiz.js`, `simulator.js`, `glossarySearch.js`, `learnHub.js`, `emergency.js`, `reportHelper.js`, `appChecklist.js`, `passwordDemo.js`, `awarenessMotion.js`, `progress.js`, `share.js`
- **UI & ENTRY LAYER (`/js/ui/` + `/js/pages/`):** `utils.js`, `nav.js`, `theme.js`, `i18n.js`, `render.js`, `renderMulti.js`, `reveal.js`, `motion.js`, plus one entry module per HTML page.

---

## Safety & Privacy Rules

- Submitted URLs are never opened, fetched, or rendered as clickable links.
- User messages, OCR screenshots, report inputs, and password demo inputs are never saved or transmitted.
- Only quiz scores, badge IDs, theme, and language preference are saved in `localStorage`.
- All user-derived UI text is inserted strictly via `createElement` / `createTextNode` / `textContent` (never `innerHTML`).
