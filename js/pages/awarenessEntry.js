/**
 * js/pages/awarenessEntry.js — Entry module for awareness.html.
 */

import { initNavigation } from "../ui/nav.js";
import { initScrollReveal } from "../ui/reveal.js";
import { initAwarenessInteractions } from "../features/awarenessMotion.js";

function start() {
  initNavigation();
  initScrollReveal();
  initAwarenessInteractions();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
}
