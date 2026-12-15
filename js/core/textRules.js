/**
 * js/core/textRules.js — CORE LOGIC LAYER.
 * Compiles phrase regular expressions once at startup and runs text-pattern
 * and dangerous-combination detection with protective warning negation.
 */

import {
  SAFE_WARNING_PHRASES,
  TEXT_RULES,
  COMBO_RULES
} from "../data/rules.js";

const SENTENCE_SPLIT_REGEX = /(?:\.(?=\s|$)|[!?;\r\n])+/;

/**
 * Escapes special regex characters inside a literal phrase.
 */
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Compiles a boundary-aware case-insensitive regex once at startup (no 'g' flag
 * so .test() remains stateless across repeated checks).
 */
function compileBoundaryPhraseRegex(phrase) {
  const lower = phrase.toLowerCase();
  const escaped = escapeRegex(lower);
  const startBoundary = /^[a-z0-9]/i.test(lower) ? "(?:^|[^a-z0-9])" : "";
  const endBoundary = /[a-z0-9]$/i.test(lower) ? "(?=$|[^a-z0-9])" : "";
  return new RegExp(startBoundary + escaped + endBoundary, "i");
}

// Compile safe-warning and rule phrase regexes once when the module loads
const COMPILED_SAFE_WARNINGS = SAFE_WARNING_PHRASES.map(compileBoundaryPhraseRegex);

const COMPILED_TEXT_RULES = TEXT_RULES.map((rule) => ({
  id: rule.id,
  title: rule.title,
  category: rule.category,
  weight: rule.weight,
  respectSafeWarning: rule.respectSafeWarning,
  whyItMatters: rule.whyItMatters,
  whatToDoNext: rule.whatToDoNext,
  compiledPhrases: rule.phrases.map((phrase) => ({
    phrase,
    regex: compileBoundaryPhraseRegex(phrase)
  })),
  patterns: rule.patterns || []
}));

/**
 * Splits input text into sentences while keeping dots inside URLs and IPs intact.
 */
export function splitIntoSentences(text) {
  return text
    .split(SENTENCE_SPLIT_REGEX)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

/**
 * Returns true if a sentence is a protective advisory such as
 * "Never share your OTP with anyone" or "Bank never asks for PIN".
 */
export function isSafeWarningSentence(sentence) {
  const lower = sentence.toLowerCase();
  for (let i = 0; i < COMPILED_SAFE_WARNINGS.length; i++) {
    if (COMPILED_SAFE_WARNINGS[i].test(lower)) {
      return true;
    }
  }
  return false;
}

/**
 * Evaluates all pre-compiled text rules across sentences.
 */
export function evaluateTextRules(rawText) {
  const sentences = splitIntoSentences(rawText);
  const matchedMap = {};

  for (let r = 0; r < COMPILED_TEXT_RULES.length; r++) {
    const rule = COMPILED_TEXT_RULES[r];
    const ruleMatches = [];

    for (let s = 0; s < sentences.length; s++) {
      const sentence = sentences[s];

      if (rule.respectSafeWarning && isSafeWarningSentence(sentence)) {
        continue;
      }

      for (let p = 0; p < rule.compiledPhrases.length; p++) {
        const entry = rule.compiledPhrases[p];
        if (entry.regex.test(sentence) && ruleMatches.indexOf(entry.phrase) === -1) {
          ruleMatches.push(entry.phrase);
        }
      }

      for (let pat = 0; pat < rule.patterns.length; pat++) {
        const patternMatch = sentence.match(rule.patterns[pat]);
        if (patternMatch && patternMatch[0]) {
          const snippet = patternMatch[0].trim();
          if (ruleMatches.indexOf(snippet) === -1) {
            ruleMatches.push(snippet);
          }
        }
      }
    }

    if (ruleMatches.length > 0) {
      matchedMap[rule.id] = {
        id: rule.id,
        title: rule.title,
        category: rule.category,
        weight: rule.weight,
        matches: ruleMatches,
        whyItMatters: rule.whyItMatters,
        whatToDoNext: rule.whatToDoNext
      };
    }
  }

  return matchedMap;
}

/**
 * Evaluates combination bonus rules when high-risk indicators co-occur.
 */
export function evaluateComboRules(matchedRuleIds) {
  const combos = [];
  const hasId = (id) => Boolean(matchedRuleIds[id]);

  for (let i = 0; i < COMBO_RULES.length; i++) {
    const combo = COMBO_RULES[i];
    let primaryOk = true;

    if (combo.requiresAll && combo.requiresAll.length > 0) {
      for (let a = 0; a < combo.requiresAll.length; a++) {
        if (!hasId(combo.requiresAll[a])) {
          primaryOk = false;
          break;
        }
      }
    }

    if (primaryOk && combo.requiresAnyPrimary && combo.requiresAnyPrimary.length > 0) {
      let foundPrimary = false;
      for (let p = 0; p < combo.requiresAnyPrimary.length; p++) {
        if (hasId(combo.requiresAnyPrimary[p])) {
          foundPrimary = true;
          break;
        }
      }
      primaryOk = foundPrimary;
    }

    let secondaryOk = true;
    if (primaryOk && combo.requiresAny && combo.requiresAny.length > 0) {
      secondaryOk = false;
      for (let s = 0; s < combo.requiresAny.length; s++) {
        if (hasId(combo.requiresAny[s])) {
          secondaryOk = true;
          break;
        }
      }
    }

    if (primaryOk && secondaryOk) {
      combos.push({
        id: combo.id,
        title: combo.title,
        category: combo.category,
        weight: combo.weight,
        matches: ["Multiple high-risk indicators appeared together"],
        whyItMatters: combo.whyItMatters,
        whatToDoNext: combo.whatToDoNext
      });
    }
  }

  return combos;
}
