/**
 * js/features/progress.js — FEATURE LOGIC.
 * Manages non-sensitive learning progress & earned badges strictly via the
 * allowlisted storage helper in js/ui/utils.js (never stores message text).
 */

import { storage } from "../ui/utils.js";

const KEY_PROGRESS = "cyberguard_quiz_progress";
const KEY_BADGES = "cyberguard_badges";

export const BADGE_DEFS = [
  {
    id: "first_quiz",
    title: "Quiz Explorer",
    description: "Completed the 10-question Spot the Scam quiz."
  },
  {
    id: "scam_spotter",
    title: "Scam Spotter",
    description: "Scored 8 out of 10 or higher on the Spot the Scam quiz."
  },
  {
    id: "simulator_survivor",
    title: "Call Breaker",
    description: "Finished the Digital Arrest Simulator without sending money."
  },
  {
    id: "glossary_reader",
    title: "Term Detective",
    description: "Explored scam terms in the CyberGuard Glossary."
  }
];

function getDefaultProgress() {
  return {
    quizzesCompleted: 0,
    bestQuizScore: 0,
    lastQuizScore: null,
    simulatorRuns: 0,
    safeSimulatorRuns: 0
  };
}

export function getProgressState() {
  const saved = storage.get(KEY_PROGRESS, null);
  return {
    ...getDefaultProgress(),
    ...(saved && typeof saved === "object" ? saved : {})
  };
}

export function getEarnedBadgeIds() {
  const list = storage.get(KEY_BADGES, []);
  return Array.isArray(list) ? list : [];
}

function awardBadges(candidateIds) {
  const existing = getEarnedBadgeIds();
  const seen = new Set(existing);
  const newlyUnlocked = [];

  for (let i = 0; i < candidateIds.length; i++) {
    const id = candidateIds[i];
    if (!seen.has(id)) {
      seen.add(id);
      existing.push(id);
      newlyUnlocked.push(id);
    }
  }

  if (newlyUnlocked.length > 0) {
    storage.set(KEY_BADGES, existing);
  }
  return newlyUnlocked;
}

export function recordQuizResult(correctCount, totalCount) {
  const prev = getProgressState();
  const next = {
    ...prev,
    quizzesCompleted: prev.quizzesCompleted + 1,
    bestQuizScore: Math.max(prev.bestQuizScore || 0, correctCount),
    lastQuizScore: `${correctCount}/${totalCount}`
  };
  storage.set(KEY_PROGRESS, next);

  const candidates = ["first_quiz"];
  if (totalCount > 0 && correctCount / totalCount >= 0.8) {
    candidates.push("scam_spotter");
  }
  return { progress: next, unlockedNow: awardBadges(candidates) };
}

export function recordSimulatorCompletion(outcomeType) {
  const prev = getProgressState();
  const isProtected = outcomeType === "protected";
  const next = {
    ...prev,
    simulatorRuns: prev.simulatorRuns + 1,
    safeSimulatorRuns: prev.safeSimulatorRuns + (isProtected ? 1 : 0)
  };
  storage.set(KEY_PROGRESS, next);

  const unlockedNow = isProtected ? awardBadges(["simulator_survivor"]) : [];
  return { progress: next, unlockedNow };
}

export function markGlossaryExplored() {
  return awardBadges(["glossary_reader"]);
}

export function clearLearningProgress() {
  storage.remove(KEY_PROGRESS);
  storage.remove(KEY_BADGES);
}
