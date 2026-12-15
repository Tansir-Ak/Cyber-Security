/**
 * js/pages/learnEntry.js — Entry module for learn.html.
 */

import { initNavigation } from "../ui/nav.js";
import { initScrollReveal } from "../ui/reveal.js";
import { initLearnHub } from "../features/learnHub.js";

function start() {
  initNavigation();
  initScrollReveal();
  initLearnHub();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
}
