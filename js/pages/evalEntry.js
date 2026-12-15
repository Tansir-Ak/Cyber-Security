/**
 * js/pages/evalEntry.js — Entry module for evaluation.html.
 */

import { initNavigation } from "../ui/nav.js";
import { initScrollReveal } from "../ui/reveal.js";
import { evaluateSampleSet } from "../core/evaluator.js";
import { createEl, clearEl } from "../ui/utils.js";

function renderEvaluation() {
  const statsGrid = document.getElementById("eval-summary-grid");
  const tbody = document.getElementById("eval-table-body");
  const noticeEl = document.getElementById("eval-placeholder-notice");

  const report = evaluateSampleSet();

  if (noticeEl) {
    noticeEl.textContent =
      report.placeholderCount > 0
        ? `Notice: ${report.placeholderCount} of ${report.total} entries in js/data/samples.js are placeholders awaiting real team-collected messages.`
        : `Evaluating all ${report.total} team-verified samples live through js/core/analyzer.js.`;
  }

  if (statsGrid) {
    clearEl(statsGrid);
    const cards = [
      { label: "Total Samples", value: String(report.total), cls: "test-stat-card" },
      { label: "Scams Caught", value: `${report.scamsCaught} / ${report.totalScam}`, cls: "test-stat-card stat-pass" },
      {
        label: "Genuine Wrongly Flagged",
        value: `${report.falsePositives} / ${report.totalGenuine}`,
        cls: report.falsePositives === 0 ? "test-stat-card stat-pass" : "test-stat-card stat-fail"
      },
      { label: "Placeholder Slots", value: String(report.placeholderCount), cls: "test-stat-card" }
    ];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < cards.length; i++) {
      const box = createEl("div", cards[i].cls);
      box.appendChild(createEl("span", "test-stat-label", cards[i].label));
      box.appendChild(createEl("span", "test-stat-value", cards[i].value));
      frag.appendChild(box);
    }
    statsGrid.appendChild(frag);
  }

  if (tbody) {
    clearEl(tbody);
    const frag = document.createDocumentFragment();
    for (let r = 0; r < report.rows.length; r++) {
      const row = report.rows[r];
      const tr = createEl("tr");
      tr.appendChild(createEl("td", "", row.id));
      tr.appendChild(createEl("td", "", `${row.expectedType}${row.isPlaceholder ? " (Placeholder)" : ""}`));

      const tdText = createEl("td");
      tdText.appendChild(createEl("code", "plain-link-code", row.input));
      tr.appendChild(tdText);

      tr.appendChild(createEl("td", "", `${row.level} (${row.score}/100)`));
      tr.appendChild(
        createEl("td", "", row.matchedRuleIds.length > 0 ? row.matchedRuleIds.join(", ") : "None")
      );
      frag.appendChild(tr);
    }
    tbody.appendChild(frag);
  }
}

function start() {
  initNavigation();
  initScrollReveal();
  renderEvaluation();

  const btn = document.getElementById("eval-rerun-btn");
  if (btn) {
    btn.addEventListener("click", renderEvaluation);
  }
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
}
