/**
 * js/pages/simulatorEntry.js — Entry module for simulator.html.
 */

import { initNavigation } from "../ui/nav.js";
import { initScrollReveal } from "../ui/reveal.js";
import { initSimulatorFeature } from "../features/simulator.js";

function start() {
  initNavigation();
  initScrollReveal();
  initSimulatorFeature();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
}
