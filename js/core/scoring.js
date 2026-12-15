/**
 * js/core/scoring.js — CORE LOGIC LAYER.
 * Sorts matched findings, sums rule weights, caps total risk at 100,
 * and classifies the numeric score into Low / Medium / High levels.
 */

import { SCORE_THRESHOLDS } from "../data/rules.js";

/**
 * Maps a 0-100 numeric score into Low / Medium / High level metadata.
 * Never describes any content as "safe".
 */
export function classifyScore(score) {
  if (score <= SCORE_THRESHOLDS.LOW_MAX) {
    return {
      level: "Low",
      levelCode: "low",
      levelLabel: "Low Risk Indication",
      summaryText:
        "Few or no known scam warning signs matched our pattern list. Keep in mind this is only an automated indication—always verify independently."
    };
  }
  if (score <= SCORE_THRESHOLDS.MEDIUM_MAX) {
    return {
      level: "Medium",
      levelCode: "medium",
      levelLabel: "Medium Risk Indication",
      summaryText:
        "Noticeable warning signs were detected. Do not click links, install apps, or pay until you verify through an official app, website, or trusted person."
    };
  }
  return {
    level: "High",
    levelCode: "high",
    levelLabel: "High Risk Indication",
    summaryText:
      "Strong scam or fraud indicators were detected. Do NOT share OTPs/PINs, transfer money, install apps, or open any link in this message."
  };
}

/**
 * Sorts findings highest-weight first, sums points, caps at 100, and returns breakdown.
 */
export function calculateScore(findings) {
  const sortedFindings = findings.slice().sort((a, b) => b.weight - a.weight);
  let rawScore = 0;

  for (let i = 0; i < sortedFindings.length; i++) {
    rawScore += sortedFindings[i].weight;
  }

  const finalScore = Math.min(SCORE_THRESHOLDS.MAX_SCORE, rawScore);
  const classification = classifyScore(finalScore);

  return {
    score: finalScore,
    rawScore,
    level: classification.level,
    levelCode: classification.levelCode,
    levelLabel: classification.levelLabel,
    summaryText: classification.summaryText,
    findings: sortedFindings,
    breakdown: sortedFindings.map((item) => ({
      id: item.id,
      title: item.title,
      category: item.category,
      points: item.weight
    }))
  };
}
