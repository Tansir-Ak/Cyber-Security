/**
 * js/ui/reveal.js — UI LAYER.
 * Uses ONE shared IntersectionObserver to reveal [data-reveal] elements once
 * as they scroll into view, caps stagger delays to the first 10 cards, and
 * falls back immediately when IntersectionObserver or motion is disabled.
 */

import { prefersReducedMotion } from "./utils.js";

const MAX_STAGGER_ITEMS = 10;
const STAGGER_STEP_MS = 50;

/**
 * Reveals all [data-reveal] elements cleanly with one shared observer.
 */
export function initScrollReveal() {
  const targets = document.querySelectorAll("[data-reveal]");
  if (!targets || targets.length === 0) {
    return null;
  }

  for (let i = 0; i < targets.length; i++) {
    targets[i].classList.add("reveal-on-scroll");
  }

  if (prefersReducedMotion() || typeof window.IntersectionObserver !== "function") {
    for (let i = 0; i < targets.length; i++) {
      targets[i].classList.add("is-revealed");
    }
    return null;
  }

  document.documentElement.classList.add("reveal-ready");

  const observer = new window.IntersectionObserver(
    (entries, obs) => {
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          obs.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
  );

  for (let i = 0; i < targets.length; i++) {
    const el = targets[i];
    if (i < MAX_STAGGER_ITEMS) {
      el.style.transitionDelay = `${i * STAGGER_STEP_MS}ms`;
    }
    observer.observe(el);
  }

  return observer;
}
