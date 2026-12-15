/**
 * js/features/quiz.js — FEATURE LOGIC.
 * Runs the 10-question Spot the Scam quiz on quiz.html using createElement,
 * textContent, DocumentFragment batching, smooth slide/fade transitions,
 * event delegation, and allowlisted badge tracking via progress.js.
 */

import { QUIZ_QUESTIONS } from "../data/quizData.js";
import { createEl, clearEl } from "../ui/utils.js";
import { animateBarScale } from "../ui/motion.js";
import { BADGE_DEFS, recordQuizResult } from "./progress.js";

function buildUnlockedBadgesBanner(unlockedIds) {
  if (!unlockedIds || unlockedIds.length === 0) return null;

  const box = createEl("div", "badge-unlock-banner");
  box.appendChild(createEl("strong", "", "New badge unlocked! "));
  const row = createEl("div", "badge-chip-row");

  for (let i = 0; i < unlockedIds.length; i++) {
    const def = BADGE_DEFS.find((b) => b.id === unlockedIds[i]);
    if (!def) continue;
    const chip = createEl("span", "badge-chip badge-chip-earned anim-pop-once", def.title);
    row.appendChild(chip);
  }
  box.appendChild(row);
  return box;
}

export function initQuizFeature() {
  const stage = document.getElementById("quiz-stage");
  if (!stage) return;

  const state = {
    currentIndex: 0,
    answers: []
  };

  function renderQuestion(animateSlide = true) {
    clearEl(stage);
    const frag = document.createDocumentFragment();
    const qIndex = state.currentIndex;
    const item = QUIZ_QUESTIONS[qIndex];
    const chosenIndex = state.answers[qIndex];
    const isAnswered = typeof chosenIndex === "number";

    const cardWrap = createEl("div", animateSlide ? "anim-slide-up" : "");

    const progressRow = createEl("div", "quiz-progress-row");
    progressRow.appendChild(
      createEl("span", "quiz-counter", `Message ${qIndex + 1} of ${QUIZ_QUESTIONS.length}`)
    );
    progressRow.appendChild(createEl("span", "quiz-topic-badge", item.topic));
    cardWrap.appendChild(progressRow);

    const track = createEl("div", "meter-track");
    const fill = createEl("div", "quiz-progress-fill");
    const ratio = (qIndex + (isAnswered ? 1 : 0)) / QUIZ_QUESTIONS.length;
    animateBarScale(fill, ratio);
    track.appendChild(fill);
    cardWrap.appendChild(track);

    cardWrap.appendChild(createEl("h2", "quiz-question-text", item.question));

    const optionsBox = createEl("div", "quiz-options");
    for (let i = 0; i < item.options.length; i++) {
      const optBtn = createEl("button", "quiz-option", item.options[i]);
      optBtn.setAttribute("type", "button");
      optBtn.setAttribute("data-option-index", String(i));

      if (isAnswered) {
        optBtn.disabled = true;
        if (i === item.correctIndex) {
          optBtn.classList.add("quiz-option-correct");
        } else if (i === chosenIndex) {
          optBtn.classList.add("quiz-option-wrong");
        }
      }
      optionsBox.appendChild(optBtn);
    }
    cardWrap.appendChild(optionsBox);

    if (isAnswered) {
      const isCorrect = chosenIndex === item.correctIndex;
      const feedback = createEl(
        "div",
        `quiz-feedback anim-fade-in ${isCorrect ? "quiz-feedback-correct" : "quiz-feedback-wrong"}`
      );
      feedback.appendChild(
        createEl(
          "span",
          "quiz-feedback-title",
          isCorrect ? "Nice spot! That's right." : "Not quite — here is what to know:"
        )
      );
      feedback.appendChild(document.createTextNode(item.explanation));
      cardWrap.appendChild(feedback);

      const actions = createEl("div", "quiz-actions");
      const nextBtn = createEl(
        "button",
        "btn btn-primary",
        qIndex < QUIZ_QUESTIONS.length - 1 ? "Next Message ->" : "See Final Score"
      );
      nextBtn.setAttribute("type", "button");
      nextBtn.id = "quiz-next-btn";
      actions.appendChild(nextBtn);
      cardWrap.appendChild(actions);
    }

    frag.appendChild(cardWrap);
    stage.appendChild(frag);
  }

  function renderSummary() {
    clearEl(stage);
    const frag = document.createDocumentFragment();
    const wrap = createEl("div", "anim-slide-up");

    let correctCount = 0;
    for (let i = 0; i < QUIZ_QUESTIONS.length; i++) {
      if (state.answers[i] === QUIZ_QUESTIONS[i].correctIndex) {
        correctCount++;
      }
    }

    const { unlockedNow } = recordQuizResult(correctCount, QUIZ_QUESTIONS.length);
    const scorePercent = Math.round((correctCount / QUIZ_QUESTIONS.length) * 100);
    let encouragement = "Great awareness! Keep pausing to verify unexpected messages before acting.";
    if (correctCount <= 4) {
      encouragement =
        "Good practice run! Take a look at our Awareness Guide and Safety Tips to spot these tricks easily.";
    } else if (correctCount <= 7) {
      encouragement = "Solid start! Check the short notes below for the messages you missed.";
    }

    const summaryBox = createEl("div", "callout-calm");
    summaryBox.appendChild(
      createEl("p", "score-value", `${correctCount} / ${QUIZ_QUESTIONS.length} (${scorePercent}%)`)
    );
    summaryBox.appendChild(createEl("p", "result-calm-message", `Quiz Complete — ${encouragement}`));
    wrap.appendChild(summaryBox);

    const badgeBanner = buildUnlockedBadgesBanner(unlockedNow);
    if (badgeBanner) {
      wrap.appendChild(badgeBanner);
    }

    const actions = createEl("div", "quiz-actions");
    const retakeBtn = createEl("button", "btn btn-primary", "Retake Quiz");
    retakeBtn.setAttribute("type", "button");
    retakeBtn.id = "quiz-retake-btn";
    actions.appendChild(retakeBtn);

    const learnLink = createEl("a", "btn btn-secondary", "View Badges & Hub");
    learnLink.setAttribute("href", "learn.html");
    actions.appendChild(learnLink);

    const checkerLink = createEl("a", "btn btn-secondary", "Check a Message");
    checkerLink.setAttribute("href", "index.html");
    actions.appendChild(checkerLink);
    wrap.appendChild(actions);

    wrap.appendChild(createEl("h2", "quiz-question-text", "Answer Review"));
    const reviewList = createEl("ul", "quiz-review-list");

    for (let j = 0; j < QUIZ_QUESTIONS.length; j++) {
      const q = QUIZ_QUESTIONS[j];
      const userPick = state.answers[j];
      const wasRight = userPick === q.correctIndex;

      const li = createEl("li", `quiz-review-item ${wasRight ? "review-correct" : "review-wrong"}`);
      li.appendChild(createEl("p", "quiz-review-q", `${j + 1}. [${q.topic}] ${q.question}`));
      li.appendChild(
        createEl(
          "p",
          "quiz-review-meta",
          `Your answer: ${
            typeof userPick === "number" ? q.options[userPick] : "Unanswered"
          }${wasRight ? " (Correct)" : " (Needs review)"}`
        )
      );
      if (!wasRight) {
        li.appendChild(createEl("p", "quiz-review-meta", `Right answer: ${q.options[q.correctIndex]}`));
      }
      li.appendChild(createEl("p", "quiz-review-meta", q.explanation));
      reviewList.appendChild(li);
    }

    wrap.appendChild(reviewList);
    frag.appendChild(wrap);
    stage.appendChild(frag);
  }

  // Event delegation on #quiz-stage for options, Next, and Retake buttons
  stage.addEventListener("click", (event) => {
    const optionBtn = event.target.closest("[data-option-index]");
    if (optionBtn && !optionBtn.disabled) {
      state.answers[state.currentIndex] = Number(optionBtn.getAttribute("data-option-index"));
      renderQuestion(false);
      return;
    }

    const nextBtn = event.target.closest("#quiz-next-btn");
    if (nextBtn) {
      if (state.currentIndex < QUIZ_QUESTIONS.length - 1) {
        state.currentIndex += 1;
        renderQuestion(true);
      } else {
        renderSummary();
      }
      return;
    }

    const retakeBtn = event.target.closest("#quiz-retake-btn");
    if (retakeBtn) {
      state.currentIndex = 0;
      state.answers = [];
      renderQuestion(true);
    }
  });

  renderQuestion(false);
}
