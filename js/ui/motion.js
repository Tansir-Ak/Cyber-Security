/**
 * js/ui/motion.js — UI LAYER.
 * Provides small, reduced-motion-safe JavaScript motion helpers:
 *   - delay(ms)
 *   - animateCounter(element, from, to, durationMs)
 *   - animateBarScale(element, ratio0to1)
 *   - typeIntoTextarea(textarea, text, onDone) — stops instantly if user types
 */

import { prefersReducedMotion } from "./utils.js";

/**
 * Waits up to ms milliseconds (capped at 600ms) or resolves immediately under reduced motion.
 */
export function delay(ms) {
  if (prefersReducedMotion()) {
    return Promise.resolve();
  }
  const safeMs = Math.max(0, Math.min(600, Number(ms) || 0));
  return new Promise((resolve) => setTimeout(resolve, safeMs));
}

/**
 * Counts a number up smoothly inside element.textContent (200-600ms ease-out).
 */
export function animateCounter(element, from, to, durationMs = 460) {
  if (!element) return;
  const startVal = Number(from) || 0;
  const endVal = Number(to) || 0;

  if (
    prefersReducedMotion() ||
    typeof window.requestAnimationFrame !== "function" ||
    startVal === endVal
  ) {
    element.textContent = String(endVal);
    return;
  }

  const clampedDuration = Math.max(200, Math.min(600, Number(durationMs) || 460));
  const startTime = typeof performance !== "undefined" ? performance.now() : Date.now();

  function tick(now) {
    const current = typeof now === "number" ? now : Date.now();
    const progress = Math.min(1, (current - startTime) / clampedDuration);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(startVal + (endVal - startVal) * eased);
    element.textContent = String(value);

    if (progress < 1) {
      window.requestAnimationFrame(tick);
    } else {
      element.textContent = String(endVal);
    }
  }

  element.textContent = String(startVal);
  window.requestAnimationFrame(tick);
}

/**
 * Animates a horizontal progress/score bar using transform: scaleX (no layout shifts).
 */
export function animateBarScale(barEl, ratio0to1) {
  if (!barEl) return;
  const ratio = Math.max(0, Math.min(1, Number(ratio0to1) || 0));

  if (prefersReducedMotion() || typeof window.requestAnimationFrame !== "function") {
    barEl.style.transform = `scaleX(${ratio})`;
    return;
  }

  barEl.style.transform = "scaleX(0)";
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      barEl.style.transform = `scaleX(${ratio})`;
    });
  });
}

/**
 * Fills a textarea with a brief typing effect that stops immediately if the user
 * types or clicks into the box. Returns a cancel() function.
 */
export function typeIntoTextarea(textareaEl, fullText, onDone) {
  if (!textareaEl) return () => {};

  if (prefersReducedMotion()) {
    textareaEl.value = fullText;
    if (typeof onDone === "function") onDone();
    return () => {};
  }

  let timerId = null;
  let index = 0;
  const totalSteps = 18;
  const chunkSize = Math.max(1, Math.ceil(fullText.length / totalSteps));
  const stepMs = 20;
  let stopped = false;

  function cleanupListeners() {
    textareaEl.removeEventListener("keydown", cancel);
    textareaEl.removeEventListener("input", cancel);
  }

  function cancel() {
    if (stopped) return;
    stopped = true;
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
    cleanupListeners();
  }

  textareaEl.addEventListener("keydown", cancel);
  textareaEl.addEventListener("input", cancel);
  textareaEl.value = "";

  function step() {
    if (stopped) return;
    index = Math.min(fullText.length, index + chunkSize);
    textareaEl.value = fullText.slice(0, index);

    if (index < fullText.length) {
      timerId = setTimeout(step, stepMs);
    } else {
      stopped = true;
      cleanupListeners();
      if (typeof onDone === "function") onDone();
    }
  }

  timerId = setTimeout(step, stepMs);
  return cancel;
}
