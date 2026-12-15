/**
 * js/pages/appCheckEntry.js — Entry module for app-check.html.
 */

import { initNavigation } from "../ui/nav.js";
import { initScrollReveal } from "../ui/reveal.js";
import { initAppChecklist } from "../features/appChecklist.js";

function start() {
  initNavigation();
  initScrollReveal();
  initAppChecklist();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
}
