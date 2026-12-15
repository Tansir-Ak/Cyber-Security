/**
 * js/pages/sourcesEntry.js — Entry module for sources.html.
 */

import { initNavigation } from "../ui/nav.js";
import { initScrollReveal } from "../ui/reveal.js";
import { OFFICIAL_SOURCES } from "../data/sources.js";
import { createEl, clearEl } from "../ui/utils.js";

function renderSources() {
  const listEl = document.getElementById("sources-list");
  if (!listEl) return;

  clearEl(listEl);
  const frag = document.createDocumentFragment();
  for (let i = 0; i < OFFICIAL_SOURCES.length; i++) {
    const src = OFFICIAL_SOURCES[i];
    const card = createEl("article", "card mini-card");
    const head = createEl("div", "section-header");
    head.appendChild(createEl("h2", "", src.organization));
    head.appendChild(createEl("span", "section-tag", src.id.toUpperCase()));
    card.appendChild(head);

    card.appendChild(createEl("h3", "quiz-review-q", src.advisoryTitle));
    card.appendChild(createEl("p", "", src.summary));
    card.appendChild(createEl("p", "quiz-review-meta", `Reference placeholder: ${src.urlPlaceholder}`));
    card.appendChild(createEl("p", "quiz-review-meta", `Status: ${src.status}`));
    frag.appendChild(card);
  }
  listEl.appendChild(frag);
}

function start() {
  initNavigation();
  initScrollReveal();
  renderSources();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
}
