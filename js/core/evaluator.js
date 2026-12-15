/**
 * js/core/evaluator.js — CORE LOGIC LAYER.
 * Runs TEAM_SAMPLES from js/data/samples.js through the real analyzeInput() engine
 * and computes scams caught, genuine false positives, and per-sample outcomes.
 */

import { TEAM_SAMPLES } from "../data/samples.js";
import { analyzeInput } from "./analyzer.js";

/**
 * Evaluates a sample list (defaults to TEAM_SAMPLES) without altering scoring rules.
 */
export function evaluateSampleSet(samples = TEAM_SAMPLES) {
  let totalScam = 0;
  let scamsCaught = 0;
  let totalGenuine = 0;
  let falsePositives = 0;
  let placeholderCount = 0;

  const rows = [];

  for (let i = 0; i < samples.length; i++) {
    const sample = samples[i];
    const result = analyzeInput(sample.input);
    const flaggedAsRisky = result.levelCode === "medium" || result.levelCode === "high";

    if (sample.isPlaceholder) {
      placeholderCount += 1;
    }

    if (sample.expectedType === "Scam") {
      totalScam += 1;
      if (flaggedAsRisky) {
        scamsCaught += 1;
      }
    } else {
      totalGenuine += 1;
      if (flaggedAsRisky) {
        falsePositives += 1;
      }
    }

    rows.push({
      id: sample.id,
      expectedType: sample.expectedType,
      isPlaceholder: Boolean(sample.isPlaceholder),
      note: sample.note,
      input: sample.input,
      score: result.score,
      level: result.level,
      levelCode: result.levelCode,
      matchedRuleIds: result.findings.map((f) => f.id)
    });
  }

  return {
    total: samples.length,
    placeholderCount,
    totalScam,
    scamsCaught,
    totalGenuine,
    falsePositives,
    rows
  };
}
