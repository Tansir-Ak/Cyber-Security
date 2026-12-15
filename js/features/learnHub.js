/**
 * js/features/learnHub.js — FEATURE LOGIC.
 * Renders the weekly rotating Scam of the Week case study (by week number)
 * and earned badges/progress loaded via progress.js on learn.html.
 */

import { WEEKLY_CASE_STUDIES } from "../data/caseStudies.js";
import { createEl, clearEl } from "../ui/utils.js";
import {
  BADGE_DEFS,
  getEarnedBadgeIds,
  getProgressState,
  clearLearningProgress
} from "./progress.js";

/**
 * Computes a deterministic calendar week number so Scam of the Week rotates automatically.
 */
export function getWeekOfYear(dateObj = new Date()) {
  const startOfYear = new Date(dateObj.getFullYear(), 0, 1);
  const diffDays = Math.floor((dateObj - startOfYear) / 86400000);
  return Math.max(1, Math.ceil((diffDays + startOfYear.getDay() + 1) / 7));
}

export function initLearnHub() {
  const caseTarget = document.getElementById("weekly-case-card");
  const badgeTarget = document.getElementById("badges-grid");
  const statsTarget = document.getElementById("progress-summary-text");
  const resetBtn = document.getElementById("reset-progress-btn");

  if (caseTarget && WEEKLY_CASE_STUDIES.length > 0) {
    clearEl(caseTarget);
    const weekNumber = getWeekOfYear();
    const study = WEEKLY_CASE_STUDIES[weekNumber % WEEKLY_CASE_STUDIES.length];
    const frag = document.createDocumentFragment();

    const header = createEl("div", "section-header");
    header.appendChild(createEl("h2", "", `Scam of the Week (Week ${weekNumber}): ${study.title}`));
    header.appendChild(createEl("span", "section-tag", study.scamType));
    frag.appendChild(header);

    frag.appendChild(createEl("p", "section-summary", study.summary));

    const sampleBox = createEl("div", "highlighted-box");
    sampleBox.appendChild(createEl("strong", "", "Example Scam Text (Plain Text): "));
    sampleBox.appendChild(document.createTextNode(study.sampleMessage));
    frag.appendChild(sampleBox);

    frag.appendChild(createEl("h3", "quiz-question-text", "Warning Signs to Notice"));
    const signList = createEl("ul", "clean-list");
    for (let i = 0; i < study.warningSigns.length; i++) {
      signList.appendChild(createEl("li", "", study.warningSigns[i]));
    }
    frag.appendChild(signList);

    const takeaway = createEl("div", "callout-calm");
    takeaway.appendChild(createEl("strong", "", "What helps: "));
    takeaway.appendChild(document.createTextNode(study.takeaway));
    frag.appendChild(takeaway);

    caseTarget.appendChild(frag);
  }

  function renderProgressAndBadges() {
    const progress = getProgressState();
    const earned = new Set(getEarnedBadgeIds());

    if (statsTarget) {
      statsTarget.textContent = `Quizzes finished: ${progress.quizzesCompleted} | Best quiz score: ${progress.bestQuizScore}/10 | Safe simulator completions: ${progress.safeSimulatorRuns}`;
    }

    if (badgeTarget) {
      clearEl(badgeTarget);
      const frag = document.createDocumentFragment();
      for (let i = 0; i < BADGE_DEFS.length; i++) {
        const def = BADGE_DEFS[i];
        const unlocked = earned.has(def.id);
        const card = createEl("div", unlocked ? "mini-card badge-card-earned" : "mini-card");
        card.appendChild(
          createEl(
            "span",
            unlocked ? "badge-chip badge-chip-earned" : "badge-chip",
            unlocked ? "Earned" : "Locked"
          )
        );
        card.appendChild(createEl("h3", "quiz-review-q", def.title));
        card.appendChild(createEl("p", "quiz-review-meta", def.description));
        frag.appendChild(card);
      }
      badgeTarget.appendChild(frag);
    }
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      clearLearningProgress();
      renderProgressAndBadges();
    });
  }

  renderProgressAndBadges();
}
