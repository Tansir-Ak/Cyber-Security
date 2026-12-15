/**
 * js/pages/quizEntry.js — Entry module for quiz.html.
 * Loads only navigation and the quiz feature module.
 */

import { initNavigation } from "../ui/nav.js";
import { initScrollReveal } from "../ui/reveal.js";
import { initQuizFeature } from "../features/quiz.js";

function start() {
  initNavigation();
  initScrollReveal();
  initQuizFeature();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
}
