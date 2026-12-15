/**
 * js/pages/glossaryEntry.js — Entry module for glossary.html.
 */

import { initNavigation } from "../ui/nav.js";
import { initScrollReveal } from "../ui/reveal.js";
import { initGlossaryFeature } from "../features/glossarySearch.js";

function start() {
  initNavigation();
  initScrollReveal();
  initGlossaryFeature();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
}
