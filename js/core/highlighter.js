/**
 * js/core/highlighter.js — CORE LOGIC LAYER.
 * Finds character start/end positions of matched scam phrases and flagged links
 * inside the input string. Returns position ranges only (no HTML), skipping
 * protective warning sentences for rules with respectSafeWarning: true.
 */

import { TEXT_RULES } from "../data/rules.js";
import { isSafeWarningSentence } from "./textRules.js";

const SENTENCE_BOUNDARY_REGEX = /(?:\.(?=\s|$)|[!?;\r\n])+/g;

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Pre-compile global search regexes once at module load
const HIGHLIGHT_RULES = TEXT_RULES.map((rule) => ({
  id: rule.id,
  title: rule.title,
  category: rule.category,
  respectSafeWarning: rule.respectSafeWarning,
  phraseMatchers: rule.phrases.map((phrase) => {
    const lower = phrase.toLowerCase();
    const escaped = escapeRegex(lower);
    const startB = /^[a-z0-9]/i.test(lower) ? "(^|[^a-z0-9])" : "";
    const endB = /[a-z0-9]$/i.test(lower) ? "(?=$|[^a-z0-9])" : "";
    return {
      phrase,
      hasPrefixGroup: Boolean(startB),
      regex: new RegExp(`${startB}(${escaped})${endB}`, "gi")
    };
  }),
  patternMatchers: (rule.patterns || []).map(
    (pat) => new RegExp(pat.source, pat.flags.includes("g") ? pat.flags : `${pat.flags}g`)
  )
}));

/**
 * Splits text into sentence spans with exact character offsets [start, end].
 */
function getSentenceSpans(text) {
  const spans = [];
  let lastIndex = 0;
  SENTENCE_BOUNDARY_REGEX.lastIndex = 0;
  let match;

  while ((match = SENTENCE_BOUNDARY_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      spans.push({ start: lastIndex, end: match.index, text: text.slice(lastIndex, match.index) });
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    spans.push({ start: lastIndex, end: text.length, text: text.slice(lastIndex) });
  }
  return spans;
}

/**
 * Merges overlapping position spans, preferring longer/earlier matches.
 */
function mergeRanges(ranges) {
  if (ranges.length === 0) return [];
  const sorted = ranges.slice().sort((a, b) => a.start - b.start || b.end - a.end);
  const merged = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i];
    const prev = merged[merged.length - 1];
    if (current.start < prev.end) {
      if (current.end > prev.end) {
        prev.end = current.end;
      }
    } else {
      merged.push({ ...current });
    }
  }
  return merged;
}

/**
 * Returns sorted non-overlapping highlight positions { start, end, category, label }.
 */
export function findHighlightRanges(rawText, analysisResult) {
  if (typeof rawText !== "string" || !rawText.trim() || !analysisResult || analysisResult.isEmpty) {
    return [];
  }

  const firedIds = new Set(analysisResult.findings.map((f) => f.id));
  if (firedIds.size === 0) {
    return [];
  }

  const ranges = [];
  const sentenceSpans = getSentenceSpans(rawText);

  for (let s = 0; s < sentenceSpans.length; s++) {
    const span = sentenceSpans[s];
    const isSafeClause = isSafeWarningSentence(span.text);

    for (let r = 0; r < HIGHLIGHT_RULES.length; r++) {
      const rule = HIGHLIGHT_RULES[r];
      if (!firedIds.has(rule.id)) continue;
      if (rule.respectSafeWarning && isSafeClause) continue;

      for (let p = 0; p < rule.phraseMatchers.length; p++) {
        const pm = rule.phraseMatchers[p];
        pm.regex.lastIndex = 0;
        let match;
        while ((match = pm.regex.exec(span.text)) !== null) {
          const prefixLen = pm.hasPrefixGroup ? match[1].length : 0;
          const phraseText = pm.hasPrefixGroup ? match[2] : match[1];
          const start = span.start + match.index + prefixLen;
          ranges.push({
            start,
            end: start + phraseText.length,
            category: "text",
            label: rule.title
          });
        }
      }

      for (let pt = 0; pt < rule.patternMatchers.length; pt++) {
        const pat = rule.patternMatchers[pt];
        pat.lastIndex = 0;
        let match;
        while ((match = pat.exec(span.text)) !== null) {
          ranges.push({
            start: span.start + match.index,
            end: span.start + match.index + match[0].length,
            category: "text",
            label: rule.title
          });
        }
      }
    }
  }

  // Highlight any suspicious URLs parsed in analysisResult
  const parsedLinks = analysisResult.parsedLinks || [];
  for (let l = 0; l < parsedLinks.length; l++) {
    const linkInfo = parsedLinks[l];
    if (!linkInfo.flags || linkInfo.flags.length === 0) continue;

    let searchFrom = 0;
    while (searchFrom < rawText.length) {
      const idx = rawText.indexOf(linkInfo.raw, searchFrom);
      if (idx === -1) break;
      ranges.push({
        start: idx,
        end: idx + linkInfo.raw.length,
        category: "link",
        label: "Suspicious Link"
      });
      searchFrom = idx + linkInfo.raw.length;
    }
  }

  return mergeRanges(ranges);
}
