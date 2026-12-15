/**
 * js/ui/utils.js — UI LAYER (Shared Helpers).
 * Provides safe DOM element creation (no innerHTML), DocumentFragment batching,
 * inline SVG icon builder with explicit dimensions, debouncing, reduced-motion
 * check, formatting helpers, and an allowlisted localStorage wrapper.
 */

const ALLOWED_STORAGE_KEYS = new Set([
  "cyberguard_quiz_progress",
  "cyberguard_badges",
  "cyberguard_theme",
  "cyberguard_lang"
]);

/**
 * Creates an HTML element with optional class name and textContent (never innerHTML).
 */
export function createEl(tagName, className, textValue) {
  const el = document.createElement(tagName);
  if (className) {
    el.className = className;
  }
  if (typeof textValue === "string") {
    el.textContent = textValue;
  }
  return el;
}

/**
 * Clears all child nodes from an element safely.
 */
export function clearEl(element) {
  if (element) {
    element.textContent = "";
  }
}

/**
 * Builds an inline SVG icon with explicit width and height to prevent layout shifts.
 */
export function createSvgIcon(kind, className, size = 22) {
  if (!document.createElementNS) {
    return createEl("span", className, "!");
  }

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  if (className) {
    svg.setAttribute("class", className);
  }

  function addPath(d) {
    const p = document.createElementNS(svgNS, "path");
    p.setAttribute("d", d);
    svg.appendChild(p);
  }

  if (kind === "link") {
    addPath("M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71");
    addPath("M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71");
  } else if (kind === "info") {
    addPath("M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z");
    addPath("M12 16v-4");
    addPath("M12 8h.01");
  } else {
    addPath("M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z");
    addPath("M12 9v4");
    addPath("M12 17h.01");
  }

  return svg;
}

/**
 * Delays running a function until waitMs passes without new calls.
 */
export function debounce(fn, waitMs = 200) {
  let timerId = null;
  return function debounced(...args) {
    if (timerId !== null) {
      clearTimeout(timerId);
    }
    timerId = setTimeout(() => {
      timerId = null;
      fn.apply(this, args);
    }, waitMs);
  };
}

/**
 * Returns true if the user prefers reduced motion in OS/browser settings.
 */
export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Formats a numeric 0-100 score label consistently.
 */
export function formatScore(score) {
  return `${Number(score) || 0} / 100`;
}

/**
 * Copies plain text using Clipboard API with a safe fallback.
 */
export async function copyText(text) {
  if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "fixed";
  helper.style.opacity = "0";
  document.body.appendChild(helper);
  helper.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(helper);
  return ok;
}

/**
 * Safe storage wrapper that only allows non-sensitive preference/progress keys.
 * Never allows storing pasted messages or typed personal data.
 */
export const storage = {
  get(key, fallbackValue = null) {
    if (!ALLOWED_STORAGE_KEYS.has(key)) return fallbackValue;
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallbackValue : JSON.parse(raw);
    } catch {
      return fallbackValue;
    }
  },
  set(key, value) {
    if (!ALLOWED_STORAGE_KEYS.has(key)) return false;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
  remove(key) {
    if (!ALLOWED_STORAGE_KEYS.has(key)) return;
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage restrictions
    }
  }
};
