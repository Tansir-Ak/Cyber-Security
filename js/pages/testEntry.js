/**
 * js/pages/testEntry.js — Entry module for test.html (20-example baseline suite).
 * Runs all 10 scam and 10 genuine cases from js/data/testCases.js through
 * js/core/analyzer.js and renders the results table safely.
 */

import { initNavigation } from "../ui/nav.js";
import { initScrollReveal } from "../ui/reveal.js";
import { analyzeInput } from "../core/analyzer.js";
import { TEST_CASES } from "../data/testCases.js";
import { createEl, clearEl, formatScore } from "../ui/utils.js";

function levelPillClass(level) {
  if (level === "High") return "pill pill-high";
  if (level === "Medium") return "pill pill-medium";
  return "pill pill-low";
}

function buildStatCard(label, value, extraClass) {
  const card = createEl("div", `test-stat-card${extraClass ? ` ${extraClass}` : ""}`);
  card.appendChild(createEl("span", "test-stat-label", label));
  card.appendChild(createEl("span", "test-stat-value", value));
  return card;
}

export function initTestSuite() {
  const summaryEl = document.getElementById("test-summary-grid");
  const tbodyEl = document.getElementById("test-table-body");
  const controlsEl = document.querySelector(".test-controls");

  if (!summaryEl || !tbodyEl) return;

  let currentFilter = "all";

  function runSuite(activeFilter) {
    const results = [];
    let totalPassed = 0;
    let scamPassed = 0;
    let genuinePassed = 0;

    for (let i = 0; i < TEST_CASES.length; i++) {
      const tc = TEST_CASES[i];
      const analysis = analyzeInput(tc.input);
      const passed = analysis.level === tc.expectedLevel;

      if (passed) {
        totalPassed++;
        if (tc.type === "Scam") scamPassed++;
        if (tc.type === "Genuine") genuinePassed++;
      }

      results.push({ testCase: tc, analysis, passed });
    }

    clearEl(summaryEl);
    const summaryFrag = document.createDocumentFragment();
    const totalFailed = TEST_CASES.length - totalPassed;

    summaryFrag.appendChild(
      buildStatCard(
        "Overall Result",
        `${totalPassed} / ${TEST_CASES.length} Passed`,
        totalFailed === 0 ? "stat-pass" : "stat-fail"
      )
    );
    summaryFrag.appendChild(buildStatCard("Scam Cases", `${scamPassed} / 10 Passed`));
    summaryFrag.appendChild(buildStatCard("Genuine Cases", `${genuinePassed} / 10 Passed`));
    summaryFrag.appendChild(
      buildStatCard("Failed", String(totalFailed), totalFailed > 0 ? "stat-fail" : "")
    );
    summaryEl.appendChild(summaryFrag);

    clearEl(tbodyEl);
    const rowsFrag = document.createDocumentFragment();

    for (let r = 0; r < results.length; r++) {
      const item = results[r];
      if (activeFilter !== "all" && item.testCase.type !== activeFilter) {
        continue;
      }

      const tr = document.createElement("tr");
      tr.appendChild(createEl("td", "", String(item.testCase.id)));

      const typeCell = document.createElement("td");
      const kindClass = item.testCase.type === "Scam" ? "pill pill-scam" : "pill pill-genuine";
      typeCell.appendChild(createEl("span", kindClass, item.testCase.type));
      typeCell.appendChild(document.createElement("br"));
      typeCell.appendChild(document.createTextNode(item.testCase.scenario));
      tr.appendChild(typeCell);

      tr.appendChild(createEl("td", "test-input-cell", item.testCase.input));

      const expectedCell = document.createElement("td");
      expectedCell.appendChild(
        createEl("span", levelPillClass(item.testCase.expectedLevel), item.testCase.expectedLevel)
      );
      tr.appendChild(expectedCell);

      const actualCell = document.createElement("td");
      actualCell.appendChild(
        createEl("span", levelPillClass(item.analysis.level), item.analysis.level)
      );
      tr.appendChild(actualCell);

      tr.appendChild(createEl("td", "", formatScore(item.analysis.score)));

      const indicatorNames = item.analysis.findings.map((f) => f.id);
      const rulesText = indicatorNames.length > 0 ? indicatorNames.join(", ") : "None matched";
      tr.appendChild(createEl("td", "test-rules-cell", rulesText));

      const statusCell = document.createElement("td");
      statusCell.appendChild(
        createEl("span", item.passed ? "pill pill-pass" : "pill pill-fail", item.passed ? "PASS" : "FAIL")
      );
      tr.appendChild(statusCell);

      rowsFrag.appendChild(tr);
    }

    tbodyEl.appendChild(rowsFrag);
  }

  if (controlsEl) {
    controlsEl.addEventListener("click", (event) => {
      const filterBtn = event.target.closest("[data-filter]");
      if (filterBtn) {
        currentFilter = filterBtn.getAttribute("data-filter") || "all";
        const allBtns = controlsEl.querySelectorAll("[data-filter]");
        for (let i = 0; i < allBtns.length; i++) {
          allBtns[i].classList.remove("active");
        }
        filterBtn.classList.add("active");
        runSuite(currentFilter);
        return;
      }

      if (event.target.closest("#rerun-btn")) {
        runSuite(currentFilter);
      }
    });
  }

  runSuite(currentFilter);
}

function start() {
  initNavigation();
  initScrollReveal();
  initTestSuite();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
}
