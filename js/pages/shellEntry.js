/**
 * js/pages/shellEntry.js — Entry module for static content pages (awareness.html, help.html).
 * Loads only navigation and scroll reveal without loading analyzer or feature modules.
 */

import { initNavigation } from "../ui/nav.js";
import { initScrollReveal } from "../ui/reveal.js";

function start() {
  initNavigation();
  initScrollReveal();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
}
