/**
 * js/pages/reportEntry.js — Entry module for report.html.
 */

import { initNavigation } from "../ui/nav.js";
import { initScrollReveal } from "../ui/reveal.js";
import { initReportHelper } from "../features/reportHelper.js";

function start() {
  initNavigation();
  initScrollReveal();
  initReportHelper();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
}
