# Cyber Security Awareness Platform for Phishing, Digital Arrest Scams, and Malicious Applications

A lightweight, beginner-friendly static web application (**CyberGuard India**) designed for Indian college students and first-time internet users to inspect suspicious SMS messages, emails, and links locally in the browser, understand common cyber fraud tactics, and learn emergency steps to report scams.

> **College Project Details**
> - **Institution:** Anjuman Institute of Technology and Management, Bhatkal — Department of Computer Science and Engineering
> - **Course:** Project Work-1 (Phase-1)
> - **Team:** Tansir Ahmed Kashimji (`2AB25CI089`), Raakin (`2AB25CI077`), Eissa Anish (`2AB25CI027`), Areeb Shabandari (`2AB25CI013`), Abdullah Siddique (`2AB25CI006`)
> - **Guidance:** Mr. Chinmay, Lecturer

---

## Pages & Features

| File | Purpose |
| --- | --- |
| `index.html` | **Scam & Link Checker** — Paste any SMS, WhatsApp/Telegram message, email, or URL and click **Check** to get a `0–100` risk score, risk level (`Low`, `Medium`, `High`), plain-text extracted links, matched warning signs, why each matters, and next steps. Includes **Clear** and 3 quick demo samples. |
| `pages/awareness.html` | **Awareness Guide** — Explains **Phishing**, **Digital Arrest Scams** (including the legal fact that "digital arrest" does not exist in India), and **Malicious Applications** (`.apk` files & remote-access apps like AnyDesk/TeamViewer) with warning signs and practical precautions. |
| `pages/quiz.html` | **Cyber Safety Quiz (10 Questions)** — Interactive browser-only quiz testing real Indian scam scenarios (phishing SMS, OTP warning clauses, UPI QR traps, `@` URLs, digital arrest, `.apk` & AnyDesk traps, and `1930` response) with instant explanations and full review. |
| `pages/help.html` | **Emergency Help** — Clear 6-step checklist: **1. Stop Contact**, **2. Stop Payments & Secure Phone/Accounts**, **3. Keep Evidence**, **4. Call Your Bank**, **5. Call `1930`**, and **6. Report at `cybercrime.gov.in`**. |
| `pages/test.html` | **Browser Test Suite (20 Cases)** — Automatically tests **10 Scam** and **10 Genuine** messages through `CyberGuard.analyzeInput()` and compares expected vs. actual risk levels (`PASS`/`FAIL`), with filters and a Re-run button. |

---

## Architecture & File Structure

The project uses **only HTML, CSS, and plain JavaScript** (no frameworks, build tools, backend server, database, login, or external APIs). Files are separated by responsibility while keeping `index.html` at the root for direct `file://` opening and GitHub Pages root hosting. Scripts share a single browser global namespace (`window.CyberGuard`) and load using classic `<script defer>` tags instead of ES modules (`type="module"`).

```text
Cyber Security/
├── index.html             # Root entry point — Scam & Link Checker page
├── README.md              # Project documentation, deployment, and viva guide
├── pages/                 # Secondary HTML pages (Frontend views)
│   ├── awareness.html     # Scam education guide (Phishing, Digital Arrest, Malicious Apps)
│   ├── quiz.html          # Interactive 10-question cyber safety quiz
│   ├── help.html          # 6-step emergency response & 1930 / cybercrime.gov.in guide
│   └── test.html          # Automated 20-case browser test suite (10 Scam + 10 Genuine)
├── ui-ux/                 # Styling & DOM presentation layer
│   ├── style.css          # Shared responsive stylesheet across all 5 pages
│   └── ui.js              # Safe DOM rendering controller for index.html
├── engine/                # Client-side analysis logic (no server backend)
│   └── analyzer.js        # Pure string-based text/link analysis and scoring engine
└── data/                  # Client-side static rule store (no database)
    └── rules.js           # All keywords, regex patterns, domain allowlists, and weights
```

### Data Flow (Checker)
1. User enters text in `index.html` and clicks **Check**.
2. `ui-ux/ui.js` passes the raw string to `CyberGuard.analyzeInput()` in `engine/analyzer.js`.
3. `engine/analyzer.js` reads rules from `CyberGuard.RULES` in `data/rules.js`, splits sentences, extracts links as plain text, runs text + link + combination checks, and caps the score at `100`.
4. `ui-ux/ui.js` renders the score, non-clickable extracted links (`<code>`), and explanation cards strictly using `document.createElement()` and `.textContent`.

---

## Scoring & Detection Rules (`data/rules.js` & `engine/analyzer.js`)

### Risk Levels (`SCORE_THRESHOLDS`)
- **`0–29` (`Low`):** Low Risk Indication (few or no known patterns matched)
- **`30–59` (`Medium`):** Medium Risk Indication (noticeable warning signs found)
- **`60–100` (`High`):** High Risk Indication (strong scam/fraud indicators found)

> Every result notes that the score is **only an automated indication** based on known patterns and never claims any message or link is guaranteed harmless.

### Text Rules (`TEXT_RULES`)
| Rule ID | Category | Weight | Examples / Behaviour |
| --- | --- | --- | --- |
| `urgency` | Text Pattern | `+18` | `"urgent"`, `"immediately"`, `"within 2 hours"`, `"expires today"`, `"kyc pending"`, `"sim will be deactivated"` |
| `threats` | Text Pattern | `+25` | `"legal action"`, `"arrest warrant"`, `"account frozen"`, `"account will be blocked"`, `"heavy penalty"`, `"money laundering"` |
| `credential_request` | Text Pattern | `+32` | Action requests for `OTP`, `PIN`, `UPI PIN`, `ATM PIN`, `MPIN`, `CVV`, or `password` (e.g., `"share your OTP"`, `"enter upi pin"`) |
| `prize_refund_bait` | Text Pattern | `+22` | `"congratulations"`, `"you won"`, `"lottery"`, `"lucky draw"`, `"income tax refund"`, `"claim cashback"` |
| `digital_arrest` | Text Pattern | `+35` | `"digital arrest"`, `"cbi"`, `"ncb"`, `"enforcement directorate"`, `"trai"`, `"customs officer"`, `"illegal parcel"`, `"fedex parcel"`, `"stay on skype"`, `"do not disconnect"` |
| `money_request` | Text Pattern | `+30` | `"transfer money"`, `"processing fee"`, `"bail amount"`, `"verification account"`, `"custody account"`, `"scan qr to receive"`, `"approve collect"` |
| `apk_remote_app` | Text Pattern | `+35` | `"anydesk"`, `"teamviewer"`, `"quicksupport"`, `"rustdesk"`, `"screen share"`, `"install apk"`, `"download apk"`, `".apk"`, `"unknown sources"` |

### False-Positive Protection (`SAFE_WARNING_PHRASES`)
Messages from real banks often say *"Your OTP is 482910. Never share this OTP with anyone"* or *"Bank never asks for OTP or PIN"*.
- `analyzer.js` splits input at sentence boundaries (`.`, `!`, `?`, `;`, newlines) without splitting inside URLs or IP addresses.
- Rules with `respectSafeWarning: true` (`threats`, `credential_request`, `digital_arrest`, `money_request`, `apk_remote_app`) skip any individual sentence containing protective phrasing such as `"never share"`, `"do not share"`, `"never asks"`, `"did not request"`, or `"never transfer"`.
- If a scammer mixes a decoy warning sentence with a real request in the next sentence (e.g., *"Never share your OTP. Enter your OTP at http://..."*), the second sentence is still flagged.
- Phrase matching uses token/word boundaries so normal words like `"train"` do not falsely match `"TRAI"`.

### Link Rules (`LINK_RULES`)
| Rule ID | Weight | What It Detects |
| --- | --- | --- |
| `lookalike_domain` | `+35` | Non-official domains imitating trusted brands (brand substrings, `0→o`, `1→i/l`, `rn→m`, or 1–2 edit typos), while allowlisting `OFFICIAL_DOMAINS` (`sbi.co.in`, `hdfcbank.com`, `cybercrime.gov.in`, etc.) and `.gov.in` / `.nic.in` / `.ac.in` / `.edu.in` / `.res.in` |
| `ip_address_domain` | `+35` | Raw IPv4/IPv6 host addresses (e.g., `http://45.88.12.9/netbanking`) |
| `many_subdomains` | `+18` | `3` or more subdomains beyond the registrable domain, accounting for two-part TLDs like `.co.in` and `.ac.in` (e.g., `exam.portal.college.ac.in` has 2 subdomains and is allowed; `login.kyc.verify.uidai.fake-portal.com` has 4 and is flagged) |
| `url_shortener` | `+20` | Shorteners such as `bit.ly`, `tinyurl.com`, `rb.gy`, `is.gd`, `cutt.ly`, `t.co`, `ow.ly`, `shorturl.at`, `goo.gl` |
| `at_in_url` | `+35` | `@` authority trick (e.g., `https://hdfcbank.com@verify-user.top/login`), while ignoring normal email addresses (`support@hdfcbank.com`) |
| `punycode_unusual_chars` | `+35` | Punycode (`xn--`), non-ASCII homoglyph letters, `%XX` in hostname, or defanged `hxxp://` schemes |
| `no_https` | `+15` | Unencrypted `http://` (or `hxxp://`) scheme |
| `apk_download_link` | `+40` | Direct `.apk` download paths or query strings in URLs |

### Dangerous Combination Bonuses (`COMBO_RULES`)
Extra risk points are awarded when multiple tactics appear together (total capped at `100`):
- `combo_threat_money` (`+20`): `threats` + `money_request`
- `combo_digital_arrest_pressure` (`+20`): `digital_arrest` + (`threats` / `money_request` / `urgency`)
- `combo_credential_trap` (`+20`): `credential_request` + (`urgency` or suspicious link rule)
- `combo_apk_remote_trap` (`+20`): (`apk_remote_app` / `apk_download_link`) + (`urgency` / `threats` / `prize_refund_bait` / `credential_request` / risky link)
- `combo_bait_action` (`+15`): `prize_refund_bait` + (`money_request` or suspicious link rule)

---

## Safety & Privacy Guarantees

1. **No Link Activation:** Submitted URLs are parsed strictly as strings and rendered only inside `<code>` tags—never `<a href>`, `fetch()`, `XMLHttpRequest`, or `window.open()`.
2. **No XSS Injection:** User input and matched snippets are rendered exclusively with `.textContent` / `document.createTextNode()`—`innerHTML`, `outerHTML`, `insertAdjacentHTML`, and `document.write` are never used.
3. **No Data Storage or Transmission:** No `localStorage`, `sessionStorage`, cookies, analytics, or external API calls. Everything stays in browser memory during the check and clears on **Clear** or page refresh.
4. **No False Certainty:** Results never describe any message or URL as safe; even `0 / 100` states that the score is only an automated indication.

---

## How to Run Locally

1. Open the project folder (`Cyber Security`).
2. Double-click `index.html` to open it directly in Chrome, Edge, or Firefox (`file://`).
3. Navigate across **Checker** (`index.html`), **Awareness** (`pages/awareness.html`), **Quiz** (`pages/quiz.html`), **Emergency Help** (`pages/help.html`), and **Test Suite** (`pages/test.html` in the footer).

*(Optional local server preview)*:
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000/index.html`.

---

## How to Deploy on GitHub Pages

All file links (`ui-ux/style.css`, `data/rules.js`, `pages/awareness.html`, etc.) are relative, so the site works cleanly on GitHub Pages subpaths:

1. Initialize Git inside the `Cyber Security` folder and make your first commit:
   ```bash
   git init
   git add .
   git commit -m "Initial static release of CyberGuard India"
   ```
2. Create a new repository on GitHub (for example `cyber-security-awareness-platform`), connect it, and push:
   ```bash
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
3. On GitHub, open **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **Deploy from a branch**, select branch **`main`** and folder **`/ (root)`**, then click **Save**.
5. After ~1 minute, GitHub Pages will publish the live URL at `https://<your-username>.github.io/<repo-name>/`.

---

## Quick Viva / Presentation Talking Points

- **Why plain JS without `type="module"`?** Browsers block ES module imports over `file://` due to CORS rules. Using `<script defer>` and `window.CyberGuard` lets anyone open `index.html` straight from a folder with zero setup.
- **Why `textContent` instead of `innerHTML`?** If a user pastes `<script>alert(1)</script>`, `innerHTML` could execute or break HTML markup, whereas `textContent` prints the exact characters safely as plain text.
- **How do you prevent false alarms on real bank OTP SMS?** `engine/analyzer.js` checks sentence by sentence and skips protective warning clauses containing phrases like `"never share"` or `"never asks"` (`respectSafeWarning: true`).
- **How do you verify the scoring rules?** Open `pages/test.html` to run all **20 built-in test cases** (`10` scam + `10` genuine) directly in the browser and verify `20 / 20 Passed`.

---

## Limitations & Disclaimer

- Rule-based detection relies on known patterns and keywords; brand-new scam phrasing or disguised links not matching the rules can still score low.
- This project is an **educational awareness tool**, not an antivirus scanner or legal/financial guarantee. If fraud is suspected, immediately stop contact, call your bank, dial **`1930`**, and report at **`cybercrime.gov.in`**.
