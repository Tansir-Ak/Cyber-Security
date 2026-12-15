/**
 * js/features/awarenessMotion.js — FEATURE LOGIC.
 * Powers the 5-step scroll-drawn Digital Arrest timeline (one IntersectionObserver)
 * and accessible keyboard/touch flip cards via a single delegated listener.
 */

import { prefersReducedMotion } from "../ui/utils.js";

export function initAwarenessInteractions() {
  const flipGrid = document.getElementById("flip-cards-grid");
  if (flipGrid) {
    flipGrid.addEventListener("click", (event) => {
      const cardBtn = event.target.closest(".flip-card");
      if (!cardBtn) return;
      const flipped = cardBtn.classList.toggle("is-flipped");
      cardBtn.setAttribute("aria-pressed", flipped ? "true" : "false");
    });
  }

  const timelineEl = document.getElementById("da-timeline");
  const steps = timelineEl ? timelineEl.querySelectorAll("[data-timeline-step]") : [];
  if (!timelineEl || steps.length === 0) return;

  if (prefersReducedMotion() || typeof window.IntersectionObserver !== "function") {
    timelineEl.style.setProperty("--timeline-progress", "1");
    return;
  }

  let highestSeen = 1;
  timelineEl.style.setProperty("--timeline-progress", "0.2");

  const obs = new window.IntersectionObserver(
    (entries) => {
      for (let i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          const stepNum = Number(entries[i].target.getAttribute("data-timeline-step")) || 1;
          if (stepNum > highestSeen) {
            highestSeen = stepNum;
          }
          obs.unobserve(entries[i].target);
        }
      }
      timelineEl.style.setProperty("--timeline-progress", String(Math.min(1, highestSeen / steps.length)));
    },
    { threshold: 0.25 }
  );

  for (let s = 0; s < steps.length; s++) {
    obs.observe(steps[s]);
  }
}
