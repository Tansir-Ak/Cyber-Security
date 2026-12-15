/**
 * js/core/analyzer.js — CORE LOGIC LAYER.
 * Orchestrates text rule checks, URL parsing & checks, combination bonuses,
 * and final risk scoring. Pure string analysis with zero network or storage use.
 */

import { evaluateTextRules, evaluateComboRules } from "./textRules.js";
import { extractLinks, evaluateLinkRules } from "./urlParser.js";
import { calculateScore } from "./scoring.js";

/**
 * Runs a complete local risk analysis on a pasted message or URL.
 */
export function analyzeInput(rawInput) {
  const trimmed = typeof rawInput === "string" ? rawInput.trim() : "";

  if (!trimmed) {
    return {
      isEmpty: true,
      score: 0,
      rawScore: 0,
      level: "Low",
      levelCode: "low",
      levelLabel: "No Input Provided",
      summaryText: "Paste a suspicious SMS, email, or link above to run an analysis.",
      disclaimer:
        "This score is only an automated indication based on known scam patterns. Never assume a message or link can be trusted without independent verification.",
      extractedLinks: [],
      parsedLinks: [],
      findings: [],
      breakdown: []
    };
  }

  const extractedLinks = extractLinks(trimmed);
  const textFindingsMap = evaluateTextRules(trimmed);
  const { matchedMap: linkFindingsMap, parsedLinks } = evaluateLinkRules(extractedLinks);

  const allFindings = [];
  const matchedRuleIds = {};

  for (const key in textFindingsMap) {
    if (Object.prototype.hasOwnProperty.call(textFindingsMap, key)) {
      matchedRuleIds[key] = true;
      allFindings.push(textFindingsMap[key]);
    }
  }

  for (const key in linkFindingsMap) {
    if (Object.prototype.hasOwnProperty.call(linkFindingsMap, key)) {
      matchedRuleIds[key] = true;
      allFindings.push(linkFindingsMap[key]);
    }
  }

  const comboFindings = evaluateComboRules(matchedRuleIds);
  for (let c = 0; c < comboFindings.length; c++) {
    allFindings.push(comboFindings[c]);
  }

  const scored = calculateScore(allFindings);

  return {
    isEmpty: false,
    score: scored.score,
    rawScore: scored.rawScore,
    level: scored.level,
    levelCode: scored.levelCode,
    levelLabel: scored.levelLabel,
    summaryText: scored.summaryText,
    disclaimer:
      "This score is only an automated indication based on known scam patterns. It cannot guarantee trustworthiness—scammers often invent new wording, so verify via official websites or apps.",
    extractedLinks,
    parsedLinks,
    findings: scored.findings,
    breakdown: scored.breakdown
  };
}
