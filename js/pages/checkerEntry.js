/**
 * js/pages/checkerEntry.js — Entry module for index.html.
 * Handles Single / Multi-Message / lazy Screenshot OCR modes, daily tip rotation,
 * interruptible sample typing, <=600ms feedback spinner, and result rendering.
 */

import { initNavigation } from "../ui/nav.js";
import { initScrollReveal } from "../ui/reveal.js";
import { analyzeInput } from "../core/analyzer.js";
import { renderCheckerResults } from "../ui/render.js";
import { clearEl, createEl, prefersReducedMotion } from "../ui/utils.js";
import { delay, typeIntoTextarea, animateBarScale } from "../ui/motion.js";

const SAMPLE_INPUTS = {
  phishing:
    "URGENT: Your SBI KYC is pending and your account will be blocked today. Update immediately at http://sbi-kyc-verify.xyz or share your OTP.",
  digital_arrest:
    "This is CBI Crime Branch. An illegal FedEx parcel linked to your Aadhaar was seized by customs. You are under digital arrest. Stay on Skype video call, do not disconnect, and transfer Rs 50,000 to verification account immediately.",
  genuine_otp:
    "Your OTP for netbanking login is 482910. Do not share this OTP, PIN, or CVV with anyone. Bank never asks for OTP over call or SMS."
};

const MODE_COPY = {
  single: {
    label: "Paste a suspicious message or link here",
    placeholder: "Paste a suspicious message or link here",
    buttonText: "Check Message"
  },
  multi: {
    label: "Paste a chat log (separate messages by blank lines or Sender: lines, max 30)",
    placeholder: "Caller: Parcel seized by Customs.\nCaller: Join Skype for digital arrest.\nYou: Should I pay?",
    buttonText: "Check Chat Messages"
  },
  ocr: {
    label: "Extracted screenshot text (edit if needed before re-checking)",
    placeholder: "Upload a screenshot above—extracted text appears here.",
    buttonText: "Check Message"
  }
};

const SAFETY_TIPS = [
  "Real police, CBI, or courts in India never put anyone under 'digital arrest' on a video call—hang up right away.",
  "Your UPI PIN is only for sending money. Never enter a PIN or scan a QR code to receive money.",
  "Genuine banks never ask for OTP, ATM PIN, CVV, or netbanking passwords over SMS or calls.",
  "In https://bank.com@evil-site.com, browsers actually open the address after '@', not the bank name before it.",
  "Never install .apk files shared on WhatsApp or Telegram, even as traffic e-challans or invitations.",
  "Screen-sharing apps like AnyDesk let callers see OTPs—never share pairing codes with strangers.",
  "If money is sent in an online scam, call 1930 quickly and report at cybercrime.gov.in.",
  "Instead of tapping links inside unexpected messages, open your bank's official app directly."
];

function initTipCard() {
  const tipEl = document.getElementById("daily-tip-text");
  if (tipEl) tipEl.textContent = SAFETY_TIPS[Math.floor(Math.random() * SAFETY_TIPS.length)];
}

export function initCheckerForm() {
  const form = document.getElementById("checker-form");
  const textarea = document.getElementById("suspicious-input");
  const checkBtn = document.getElementById("check-btn");
  const clearBtn = document.getElementById("clear-btn");
  const feedbackEl = document.getElementById("input-feedback");
  const resultsEl = document.getElementById("results-section");
  const sampleBar = document.querySelector(".sample-bar");
  const modeTabsEl = document.querySelector(".mode-tabs");
  const modeLabelEl = document.getElementById("input-mode-label");
  const ocrPanel = document.getElementById("ocr-panel");
  const ocrInput = document.getElementById("ocr-file-input");
  const ocrTrack = document.getElementById("ocr-progress-track");
  const ocrFill = document.getElementById("ocr-progress-fill");
  const ocrStatus = document.getElementById("ocr-status");

  if (!form || !textarea || !checkBtn || !clearBtn || !resultsEl) return;

  let currentMode = "single";
  let cancelTypingFn = null;
  let checkToken = 0;

  function stopTyping() {
    if (typeof cancelTypingFn === "function") {
      cancelTypingFn();
      cancelTypingFn = null;
    }
  }

  function setLoading(loading) {
    clearEl(checkBtn);
    if (loading) {
      checkBtn.disabled = true;
      checkBtn.appendChild(createEl("span", "btn-spinner"));
      checkBtn.appendChild(document.createTextNode("Analysing..."));
    } else {
      checkBtn.disabled = false;
      checkBtn.textContent = MODE_COPY[currentMode].buttonText;
    }
  }

  function setMode(nextMode) {
    if (nextMode !== "single" && nextMode !== "multi" && nextMode !== "ocr") return;
    currentMode = nextMode;
    const copy = MODE_COPY[nextMode];
    if (modeTabsEl) {
      const tabs = modeTabsEl.querySelectorAll("[data-mode]");
      for (let i = 0; i < tabs.length; i++) {
        tabs[i].setAttribute("aria-selected", String(tabs[i].getAttribute("data-mode") === nextMode));
      }
    }
    if (ocrPanel) ocrPanel.classList.toggle("hidden", nextMode !== "ocr");
    if (modeLabelEl) modeLabelEl.textContent = copy.label;
    textarea.setAttribute("placeholder", copy.placeholder);
    checkToken += 1;
    setLoading(false);
  }

  function showFeedback(msg) {
    if (!feedbackEl) return;
    feedbackEl.textContent = msg;
    feedbackEl.classList.remove("hidden");
  }

  function hideFeedback() {
    if (!feedbackEl) return;
    feedbackEl.textContent = "";
    feedbackEl.classList.add("hidden");
  }

  function clearResults() {
    clearEl(resultsEl);
    resultsEl.classList.add("hidden");
  }

  async function runCheck() {
    stopTyping();
    const rawValue = textarea.value;
    if (!rawValue || !rawValue.trim()) {
      checkToken += 1;
      setLoading(false);
      clearResults();
      showFeedback("Please paste a suspicious message or link first so we can check it.");
      textarea.focus();
      return;
    }

    const token = ++checkToken;
    hideFeedback();

    let singleResult = null;
    let multiItems = null;
    let multiMeta = null;

    if (currentMode === "multi") {
      const { splitMultiMessages } = await import("../core/multiMessage.js");
      multiMeta = splitMultiMessages(rawValue);
      if (multiMeta.messages.length === 0) {
        clearResults();
        showFeedback("Please paste at least one message to check.");
        textarea.focus();
        return;
      }
      multiItems = multiMeta.messages.map((text, index) => ({ index, text, result: analyzeInput(text) }));
    } else {
      singleResult = analyzeInput(rawValue);
    }

    if (!prefersReducedMotion()) {
      setLoading(true);
      await delay(420);
      if (token !== checkToken) return;
    }

    setLoading(false);
    if (currentMode === "multi") {
      const { renderMultiMessageResults } = await import("../ui/renderMulti.js");
      renderMultiMessageResults(resultsEl, multiItems, multiMeta);
    } else {
      renderCheckerResults(resultsEl, singleResult, rawValue);
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    runCheck();
  });

  clearBtn.addEventListener("click", () => {
    stopTyping();
    checkToken += 1;
    setLoading(false);
    textarea.value = "";
    hideFeedback();
    clearResults();
    textarea.focus();
  });

  textarea.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      runCheck();
    }
  });

  if (modeTabsEl) {
    modeTabsEl.addEventListener("click", (e) => {
      const tab = e.target && e.target.closest ? e.target.closest("[data-mode]") : null;
      if (!tab) return;
      stopTyping();
      setMode(tab.getAttribute("data-mode"));
    });

    modeTabsEl.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const order = ["single", "multi", "ocr"];
      const next = order[(Math.max(0, order.indexOf(currentMode)) + (e.key === "ArrowRight" ? 1 : -1) + order.length) % order.length];
      setMode(next);
      const nextBtn = modeTabsEl.querySelector(`[data-mode="${next}"]`);
      if (nextBtn) nextBtn.focus();
    });
  }

  if (ocrInput) {
    ocrInput.addEventListener("change", async () => {
      const file = ocrInput.files && ocrInput.files[0];
      if (!file) return;
      hideFeedback();
      if (ocrTrack) ocrTrack.classList.remove("hidden");
      if (ocrFill) animateBarScale(ocrFill, 0.08);
      if (ocrStatus) ocrStatus.textContent = "Loading local image reader inside your browser...";

      try {
        const { extractTextFromImage } = await import("../features/ocr.js");
        const text = await extractTextFromImage(file, (pct, msg) => {
          if (ocrFill) animateBarScale(ocrFill, Math.max(0.1, pct));
          if (ocrStatus) ocrStatus.textContent = `${msg} (${Math.round(pct * 100)}%)`;
        });
        if (!text) {
          if (ocrFill) animateBarScale(ocrFill, 0);
          if (ocrStatus) ocrStatus.textContent = "No readable text found. Try a clearer image or type the text below.";
          return;
        }
        textarea.value = text;
        if (ocrFill) animateBarScale(ocrFill, 1);
        if (ocrStatus) ocrStatus.textContent = "Text read locally in your browser. Edit below if needed.";
        runCheck();
      } catch (err) {
        if (ocrFill) animateBarScale(ocrFill, 0);
        if (ocrStatus) ocrStatus.textContent = `Could not read screenshot: ${err && err.message ? err.message : "try a clearer PNG or JPG."}`;
      }
    });
  }

  if (sampleBar) {
    sampleBar.addEventListener("click", (e) => {
      const btn = e.target && e.target.closest ? e.target.closest("[data-sample]") : null;
      const key = btn ? btn.getAttribute("data-sample") : null;
      if (!key || !SAMPLE_INPUTS[key]) return;
      stopTyping();
      if (currentMode !== "single") setMode("single");
      hideFeedback();
      checkToken += 1;
      setLoading(false);
      textarea.focus();
      cancelTypingFn = typeIntoTextarea(textarea, SAMPLE_INPUTS[key], () => {
        cancelTypingFn = null;
        runCheck();
      });
    });
  }
}

function start() {
  initNavigation();
  initScrollReveal();
  initTipCard();
  initCheckerForm();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
}
