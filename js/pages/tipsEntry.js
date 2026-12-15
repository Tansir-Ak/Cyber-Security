/**
 * js/pages/tipsEntry.js — Entry module for tips.html.
 */

import { initNavigation } from "../ui/nav.js";
import { initScrollReveal } from "../ui/reveal.js";
import { initPasswordDemo } from "../features/passwordDemo.js";

function start() {
  initNavigation();
  initScrollReveal();
  initPasswordDemo();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
}
