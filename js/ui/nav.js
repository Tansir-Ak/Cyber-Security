/**
 * js/ui/nav.js — UI LAYER.
 * Controls the shared left side panel drawer below 768px (open, close, Escape,
 * backdrop click, focus restoration), syncs active section highlights on
 * awareness.html, and applies smooth page fade transitions respecting
 * prefers-reduced-motion.
 */

import { prefersReducedMotion, createEl } from "./utils.js";
import { initTheme, toggleTheme } from "./theme.js";
import { initI18n, setLanguage } from "./i18n.js";

const VALID_AWARENESS_HASHES = new Set([
  "#phishing",
  "#digital-arrest",
  "#malicious-apps",
  "#safety-tips"
]);

export function initNavigation() {
  const panel = document.getElementById("side-panel");
  const toggleBtn = document.getElementById("menu-toggle-btn");
  const closeBtn = document.getElementById("drawer-close-btn");
  const backdrop = document.getElementById("drawer-backdrop");
  const sideNav = panel ? panel.querySelector(".side-nav") : null;
  const navLinks = panel ? panel.querySelectorAll(".side-nav-link") : [];
  const mainContainer = document.querySelector(".main-container");

  // Restore visibility when returning via browser Back/Forward cache
  window.addEventListener("pageshow", () => {
    if (mainContainer) {
      mainContainer.classList.remove("page-exit");
    }
  });

  function openDrawer() {
    if (!panel) return;
    panel.classList.add("open");
    if (backdrop) backdrop.classList.add("open");
    if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "true");
    if (closeBtn && typeof closeBtn.focus === "function") {
      closeBtn.focus();
    }
  }

  function closeDrawer(restoreFocus) {
    if (!panel) return;
    panel.classList.remove("open");
    if (backdrop) backdrop.classList.remove("open");
    if (toggleBtn) {
      toggleBtn.setAttribute("aria-expanded", "false");
      if (restoreFocus && typeof toggleBtn.focus === "function") {
        toggleBtn.focus();
      }
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      if (panel && panel.classList.contains("open")) {
        closeDrawer(false);
      } else {
        openDrawer();
      }
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", () => closeDrawer(true));
  }

  if (backdrop) {
    backdrop.addEventListener("click", () => closeDrawer(false));
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && panel && panel.classList.contains("open")) {
      closeDrawer(true);
    }
  });

  // Event delegation for page transitions & mobile drawer auto-close
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link) return;

    const href = link.getAttribute("href");
    if (link.closest(".side-nav") && panel && panel.classList.contains("open")) {
      closeDrawer(false);
    }

    if (
      prefersReducedMotion() ||
      !mainContainer ||
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      link.target === "_blank" ||
      !href ||
      href.startsWith("#") ||
      /^https?:\/\//i.test(href)
    ) {
      return;
    }

    // Check if navigating to a hash on the same page
    const targetUrl = new URL(href, window.location.href);
    if (
      targetUrl.pathname === window.location.pathname &&
      targetUrl.search === window.location.search &&
      targetUrl.hash
    ) {
      return;
    }

    event.preventDefault();
    mainContainer.classList.add("page-exit");
    window.setTimeout(() => {
      window.location.href = targetUrl.href;
    }, 180);
  });

  function syncAwarenessHashHighlight() {
    if (!document.body || document.body.getAttribute("data-page") !== "awareness") {
      return;
    }
    const rawHash = window.location && window.location.hash ? window.location.hash : "#phishing";
    const activeHash = VALID_AWARENESS_HASHES.has(rawHash) ? rawHash : "#phishing";

    for (let i = 0; i < navLinks.length; i++) {
      const link = navLinks[i];
      const sectionHash = link.getAttribute("data-section");
      if (sectionHash === activeHash) {
        link.classList.add("active");
        link.setAttribute("aria-current", "location");
      } else if (sectionHash) {
        link.classList.remove("active");
        link.removeAttribute("aria-current");
      }
    }
  }

  syncAwarenessHashHighlight();
  window.addEventListener("hashchange", syncAwarenessHashHighlight);

  if (sideNav) {
    sideNav.setAttribute("data-nav-ready", "true");
  }

  mountSidebarControls(panel);
  initTheme();
  initI18n();
  registerOfflineWorker();
}

function mountSidebarControls(panel) {
  const footer = panel ? panel.querySelector(".side-panel-footer") : null;
  if (!footer || document.getElementById("panel-prefs")) return;

  const wrap = createEl("div", "panel-prefs");
  wrap.id = "panel-prefs";

  const themeBtn = createEl("button", "pref-btn", "Switch to Dark Mode");
  themeBtn.setAttribute("type", "button");
  themeBtn.id = "theme-toggle-btn";
  themeBtn.setAttribute("aria-pressed", "false");
  themeBtn.addEventListener("click", () => toggleTheme());
  wrap.appendChild(themeBtn);

  const langLabel = createEl("label", "sr-only", "Select language");
  langLabel.setAttribute("for", "lang-select");
  wrap.appendChild(langLabel);

  const langSelect = createEl("select", "pref-select");
  langSelect.id = "lang-select";
  langSelect.setAttribute("aria-label", "Interface language");
  const langs = [
    ["en", "English"],
    ["kn", "ಕನ್ನಡ (Kannada)"],
    ["hi", "हिन्दी (Hindi)"]
  ];
  for (let i = 0; i < langs.length; i++) {
    const opt = createEl("option", "", langs[i][1]);
    opt.value = langs[i][0];
    langSelect.appendChild(opt);
  }
  langSelect.addEventListener("change", () => {
    setLanguage(langSelect.value);
  });
  wrap.appendChild(langSelect);

  const note = createEl("p", "lang-review-note hidden");
  note.id = "lang-review-note";
  wrap.appendChild(note);

  const helpline = footer.querySelector(".side-helpline-note");
  if (helpline) {
    footer.insertBefore(wrap, helpline);
  } else {
    footer.appendChild(wrap);
  }
}

function registerOfflineWorker() {
  if (
    typeof navigator !== "undefined" &&
    "serviceWorker" in navigator &&
    typeof window !== "undefined" &&
    window.location &&
    window.location.protocol !== "file:"
  ) {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  }
}
