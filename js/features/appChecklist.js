/**
 * js/features/appChecklist.js — FEATURE LOGIC.
 * Evaluates user selections across app source, permissions, and reviews on
 * app-check.html and returns educational guidance (not a device malware scan).
 */

import { APP_CHECK_GROUPS } from "../data/appChecklistData.js";
import { createEl, clearEl } from "../ui/utils.js";

export function evaluateAppChecklist(selectedMap) {
  let points = 0;
  const reasons = [];

  for (let g = 0; g < APP_CHECK_GROUPS.length; g++) {
    const group = APP_CHECK_GROUPS[g];
    const pickedId = selectedMap[group.id];
    const option = group.options.find((opt) => opt.id === pickedId) || group.options[0];
    points += option.riskPoints;
    if (option.riskPoints > 0) {
      reasons.push(option.reason);
    }
  }

  if (points >= 55) {
    return {
      levelCode: "high",
      verdict: "High Caution Advised — Avoid Installing or Granting Access",
      summary: "Educational guidance: Several warning signs match common mobile malware or screen-takeover tricks.",
      reasons
    };
  }
  if (points >= 25) {
    return {
      levelCode: "medium",
      verdict: "Medium Caution Advised — Verify Publisher First",
      summary: "Educational guidance: Double-check the official website and publisher before installing or signing in.",
      reasons
    };
  }
  return {
    levelCode: "low",
    verdict: "Lower Warning Signs in Checklist (Not a Scan)",
    summary: "Educational guidance: Your answers match official store & minimal permission habits. Still keep OS updates on.",
    reasons: reasons.length > 0 ? reasons : ["Official store source, minimal permissions, and verifiable publisher."]
  };
}

export function initAppChecklist() {
  const formEl = document.getElementById("app-check-form");
  const groupsEl = document.getElementById("app-check-groups");
  const resultEl = document.getElementById("app-check-result");

  if (!formEl || !groupsEl || !resultEl) return;

  const selected = {};
  const frag = document.createDocumentFragment();

  for (let g = 0; g < APP_CHECK_GROUPS.length; g++) {
    const group = APP_CHECK_GROUPS[g];
    selected[group.id] = group.options[0].id;

    const fs = createEl("fieldset", "mini-card");
    fs.style.marginBottom = "1rem";
    const legend = createEl("legend", "quiz-review-q", group.title);
    fs.appendChild(legend);

    for (let o = 0; o < group.options.length; o++) {
      const opt = group.options[o];
      const row = createEl("label", "emergency-check-label");
      row.style.marginTop = "0.5rem";

      const radio = createEl("input");
      radio.setAttribute("type", "radio");
      radio.setAttribute("name", `chk_${group.id}`);
      radio.setAttribute("value", opt.id);
      radio.setAttribute("data-group", group.id);
      if (o === 0) radio.checked = true;

      row.appendChild(radio);
      row.appendChild(createEl("span", "", opt.label));
      fs.appendChild(row);
    }

    frag.appendChild(fs);
  }
  groupsEl.appendChild(frag);

  function renderVerdict() {
    clearEl(resultEl);
    const res = evaluateAppChecklist(selected);
    const box = createEl("div", `result-banner level-${res.levelCode} anim-fade-in`);
    box.appendChild(createEl("h2", "quiz-question-text", res.verdict));
    box.appendChild(createEl("p", "result-calm-message", res.summary));

    const ul = createEl("ul", "clean-list");
    for (let i = 0; i < res.reasons.length; i++) {
      ul.appendChild(createEl("li", "", res.reasons[i]));
    }
    box.appendChild(ul);
    box.appendChild(
      createEl(
        "p",
        "indication-note",
        "Note: This interactive checklist gives educational guidance based on your answers—it is not an automated device scan."
      )
    );
    resultEl.appendChild(box);
  }

  groupsEl.addEventListener("change", (event) => {
    const input = event.target;
    if (!input || !input.getAttribute) return;
    const grp = input.getAttribute("data-group");
    if (grp) {
      selected[grp] = input.value;
      renderVerdict();
    }
  });

  formEl.addEventListener("submit", (event) => {
    event.preventDefault();
    renderVerdict();
  });

  renderVerdict();
}
