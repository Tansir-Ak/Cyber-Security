/**
 * js/ui/theme.js — UI LAYER.
 * Manages system prefers-color-scheme and manual light/dark toggle via
 * the allowlisted cyberguard_theme storage key.
 */

import { storage } from "./utils.js";

const THEME_KEY = "cyberguard_theme";

export function getPreferredTheme() {
  const saved = storage.get(THEME_KEY, null);
  if (saved === "dark" || saved === "light") {
    return saved;
  }
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }
  return "light";
}

export function applyTheme(themeName) {
  const normalized = themeName === "dark" ? "dark" : "light";
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.setAttribute("data-theme", normalized);
  }
  const btn = typeof document !== "undefined" ? document.getElementById("theme-toggle-btn") : null;
  if (btn) {
    btn.setAttribute("aria-pressed", normalized === "dark" ? "true" : "false");
    btn.textContent = normalized === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode";
  }
  return normalized;
}

export function toggleTheme() {
  const current =
    typeof document !== "undefined" && document.documentElement
      ? document.documentElement.getAttribute("data-theme")
      : getPreferredTheme();
  const next = current === "dark" ? "light" : "dark";
  storage.set(THEME_KEY, next);
  return applyTheme(next);
}

export function initTheme() {
  return applyTheme(getPreferredTheme());
}
