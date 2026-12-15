/**
 * js/ui/i18n.js — UI LAYER.
 * Applies English/Kannada/Hindi UI translations dynamically from js/data/i18n/*
 * without altering detection rules (which always run on the pasted message text).
 */

import { MESSAGES as EN_MESSAGES } from "../data/i18n/en.js";
import { storage } from "./utils.js";

const LANG_KEY = "cyberguard_lang";
const VALID_LANGS = new Set(["en", "kn", "hi"]);

let activeMessages = EN_MESSAGES;

export async function loadLanguagePack(langCode) {
  const code = VALID_LANGS.has(langCode) ? langCode : "en";
  if (code === "en") {
    activeMessages = EN_MESSAGES;
    return activeMessages;
  }
  try {
    const mod = await import(`../data/i18n/${code}.js`);
    activeMessages = mod && mod.MESSAGES ? mod.MESSAGES : EN_MESSAGES;
  } catch {
    activeMessages = EN_MESSAGES;
  }
  return activeMessages;
}

function setText(el, val) {
  if (el && typeof val === "string") {
    el.textContent = val;
  }
}

export function applyTranslationsToDocument(msgs = activeMessages) {
  if (typeof document === "undefined" || !msgs) return;
  if (document.documentElement) {
    document.documentElement.setAttribute("lang", msgs.langCode || "en");
  }

  setText(document.querySelector(".brand-tagline"), msgs.brandTagline);
  const navLabels = [
    ["a[href='index.html'].side-nav-link span", msgs.navCheck],
    ["a[href='awareness.html#phishing'] span", msgs.navPhishing],
    ["a[href='awareness.html#digital-arrest'] span", msgs.navDigitalArrest],
    ["a[href='awareness.html#malicious-apps'] span", msgs.navMaliciousApps],
    ["a[href='awareness.html#safety-tips'] span", msgs.navSafetyTips],
    ["a[href='help.html'].side-nav-link span", msgs.navGetHelp]
  ];
  for (let i = 0; i < navLabels.length; i++) {
    setText(document.querySelector(navLabels[i][0]), navLabels[i][1]);
  }

  setText(document.querySelector(".side-helpline-note"), msgs.helplineNote);

  if (document.body && document.body.getAttribute("data-page") === "checker") {
    setText(document.querySelector(".hero-welcome"), msgs.checkerWelcome);
    setText(document.querySelector(".hero-card h1"), msgs.checkerHeading);
    setText(document.querySelector(".hero-lead"), msgs.checkerLead);
    setText(document.querySelector(".privacy-note"), msgs.checkerPrivacy);
    setText(document.getElementById("clear-btn"), msgs.btnClear);
    setText(document.querySelector(".tip-label"), msgs.didYouKnow);
    const singleTab = document.getElementById("mode-single-btn");
    const checkBtn = document.getElementById("check-btn");
    if (checkBtn && !checkBtn.disabled && singleTab) {
      checkBtn.textContent =
        singleTab.getAttribute("aria-selected") === "true" ? msgs.btnCheckSingle : msgs.btnCheckMulti;
    }
  }

  const noticeEl = document.getElementById("lang-review-note");
  if (noticeEl) {
    if (msgs.reviewStatus === "needs native speaker review") {
      noticeEl.textContent = `${msgs.langName}: needs native speaker review`;
      noticeEl.classList.remove("hidden");
    } else {
      noticeEl.textContent = "";
      noticeEl.classList.add("hidden");
    }
  }
}

export async function setLanguage(langCode) {
  const code = VALID_LANGS.has(langCode) ? langCode : "en";
  storage.set(LANG_KEY, code);
  const msgs = await loadLanguagePack(code);
  applyTranslationsToDocument(msgs);
  return msgs;
}

export async function initI18n() {
  const saved = storage.get(LANG_KEY, "en");
  const selectEl = document.getElementById("lang-select");
  if (selectEl) {
    selectEl.value = VALID_LANGS.has(saved) ? saved : "en";
  }
  const msgs = await loadLanguagePack(saved);
  applyTranslationsToDocument(msgs);
  return msgs;
}
