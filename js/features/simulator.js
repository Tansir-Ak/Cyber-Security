/**
 * js/features/simulator.js — FEATURE LOGIC.
 * Runs the branching Digital Arrest story simulator using createElement,
 * textContent, DocumentFragment batching, and slide/fade step reveals.
 */

import { SIMULATOR_SCENES } from "../data/simulatorData.js";
import { createEl, clearEl } from "../ui/utils.js";
import { BADGE_DEFS, recordSimulatorCompletion } from "./progress.js";

export function initSimulatorFeature() {
  const stage = document.getElementById("simulator-stage");
  if (!stage) return;

  const state = {
    currentId: "start",
    chosenChoice: null,
    history: []
  };

  function renderCurrentScene(animateSlide = true) {
    clearEl(stage);
    const scene = SIMULATOR_SCENES[state.currentId] || SIMULATOR_SCENES.start;
    const frag = document.createDocumentFragment();
    const wrap = createEl("div", animateSlide ? "anim-slide-up" : "");

    if (scene.isEnding) {
      const outcomeClass =
        scene.outcomeType === "protected" ? "quiz-feedback-correct" : "quiz-feedback-wrong";
      const summaryBox = createEl("div", `quiz-feedback anim-fade-in ${outcomeClass}`);
      summaryBox.appendChild(createEl("h2", "warning-item-title", scene.title));
      summaryBox.appendChild(createEl("p", "result-calm-message", scene.summary));
      wrap.appendChild(summaryBox);

      const { unlockedNow } = recordSimulatorCompletion(scene.outcomeType);
      if (unlockedNow.length > 0) {
        const badgeBox = createEl("div", "badge-unlock-banner");
        badgeBox.appendChild(createEl("strong", "", "New badge earned! "));
        const row = createEl("div", "badge-chip-row");
        for (let b = 0; b < unlockedNow.length; b++) {
          const def = BADGE_DEFS.find((d) => d.id === unlockedNow[b]);
          if (def) {
            row.appendChild(createEl("span", "badge-chip badge-chip-earned anim-pop-once", def.title));
          }
        }
        badgeBox.appendChild(row);
        wrap.appendChild(badgeBox);
      }

      const officerBox = createEl("div", "callout-calm");
      officerBox.appendChild(createEl("strong", "", "What a real officer would never do: "));
      officerBox.appendChild(document.createTextNode(scene.realOfficerNote));
      wrap.appendChild(officerBox);

      if (scene.lessons && scene.lessons.length > 0) {
        wrap.appendChild(createEl("h3", "quiz-question-text", "Key Takeaways From Your Path"));
        const list = createEl("ul", "clean-list");
        for (let i = 0; i < scene.lessons.length; i++) {
          list.appendChild(createEl("li", "", scene.lessons[i]));
        }
        wrap.appendChild(list);
      }

      const actions = createEl("div", "quiz-actions");
      const restartBtn = createEl("button", "btn btn-primary", "Restart Simulator");
      restartBtn.setAttribute("type", "button");
      restartBtn.id = "sim-restart-btn";
      actions.appendChild(restartBtn);

      if (scene.outcomeType === "at_risk") {
        const helpBtn = createEl("a", "btn btn-secondary", "Open Emergency Checklist");
        helpBtn.setAttribute("href", "emergency.html");
        actions.appendChild(helpBtn);
      }
      const hubBtn = createEl("a", "btn btn-secondary", "Back to Learning Hub");
      hubBtn.setAttribute("href", "learn.html");
      actions.appendChild(hubBtn);
      wrap.appendChild(actions);

      frag.appendChild(wrap);
      stage.appendChild(frag);
      return;
    }

    const headerRow = createEl("div", "quiz-progress-row");
    headerRow.appendChild(createEl("span", "quiz-counter", `Step ${scene.stepNumber} of 3`));
    headerRow.appendChild(createEl("span", "quiz-topic-badge", scene.speaker));
    wrap.appendChild(headerRow);

    const dialogueBox = createEl("div", "callout-calm");
    dialogueBox.appendChild(createEl("p", "quiz-question-text", scene.dialogue));
    wrap.appendChild(dialogueBox);

    if (!state.chosenChoice) {
      wrap.appendChild(createEl("p", "input-label", "What would you do next?"));
      const choicesList = createEl("div", "quiz-options");
      for (let c = 0; c < scene.choices.length; c++) {
        const choiceBtn = createEl("button", "quiz-option", scene.choices[c].label);
        choiceBtn.setAttribute("type", "button");
        choiceBtn.setAttribute("data-choice-index", String(c));
        choicesList.appendChild(choiceBtn);
      }
      wrap.appendChild(choicesList);
    } else {
      const choice = state.chosenChoice;
      const consequenceBox = createEl("div", "quiz-feedback anim-fade-in");
      consequenceBox.appendChild(createEl("span", "quiz-feedback-title", "What happened next:"));
      consequenceBox.appendChild(document.createTextNode(choice.consequence));
      wrap.appendChild(consequenceBox);

      const officerBox = createEl("div", "callout-calm anim-fade-in");
      officerBox.appendChild(createEl("strong", "", "What a real officer would never do: "));
      officerBox.appendChild(document.createTextNode(scene.realOfficerNote));
      wrap.appendChild(officerBox);

      const actions = createEl("div", "quiz-actions");
      const continueBtn = createEl("button", "btn btn-primary", "Continue Story ->");
      continueBtn.setAttribute("type", "button");
      continueBtn.id = "sim-continue-btn";
      actions.appendChild(continueBtn);

      const restartBtn = createEl("button", "btn btn-secondary", "Restart");
      restartBtn.setAttribute("type", "button");
      restartBtn.id = "sim-restart-btn";
      actions.appendChild(restartBtn);
      wrap.appendChild(actions);
    }

    frag.appendChild(wrap);
    stage.appendChild(frag);
  }

  stage.addEventListener("click", (event) => {
    const choiceBtn = event.target.closest("[data-choice-index]");
    if (choiceBtn) {
      const idx = Number(choiceBtn.getAttribute("data-choice-index"));
      const scene = SIMULATOR_SCENES[state.currentId];
      if (scene && scene.choices && scene.choices[idx]) {
        state.chosenChoice = scene.choices[idx];
        renderCurrentScene(false);
      }
      return;
    }

    if (event.target.closest("#sim-continue-btn")) {
      if (state.chosenChoice) {
        state.history.push(state.currentId);
        state.currentId = state.chosenChoice.nextId;
        state.chosenChoice = null;
        renderCurrentScene(true);
      }
      return;
    }

    if (event.target.closest("#sim-restart-btn")) {
      state.currentId = "start";
      state.chosenChoice = null;
      state.history = [];
      renderCurrentScene(true);
    }
  });

  renderCurrentScene(false);
}
