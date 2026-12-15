/**
 * js/pages/emergencyEntry.js — Entry module for emergency.html.
 */

import { initNavigation } from "../ui/nav.js";
import { initScrollReveal } from "../ui/reveal.js";
import { initEmergencyChecklist } from "../features/emergency.js";

function start() {
  initNavigation();
  initScrollReveal();
  initEmergencyChecklist();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
}
