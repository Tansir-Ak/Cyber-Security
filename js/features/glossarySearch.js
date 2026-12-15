/**
 * js/features/glossarySearch.js — FEATURE LOGIC.
 * Powers glossary.html with category filters, 200ms debounced search,
 * DocumentFragment batching, and Term Detective badge tracking.
 */

import { GLOSSARY_TERMS } from "../data/glossary.js";
import { createEl, clearEl, debounce } from "../ui/utils.js";
import { markGlossaryExplored } from "./progress.js";

export function initGlossaryFeature() {
  const searchInput = document.getElementById("glossary-search-input");
  const filterRow = document.getElementById("glossary-filters");
  const countEl = document.getElementById("glossary-count");
  const listEl = document.getElementById("glossary-list");

  if (!listEl) return;

  let activeCategory = "All";
  let currentQuery = "";
  let badgeAwarded = false;

  const categories = ["All"];
  for (let i = 0; i < GLOSSARY_TERMS.length; i++) {
    if (categories.indexOf(GLOSSARY_TERMS[i].category) === -1) {
      categories.push(GLOSSARY_TERMS[i].category);
    }
  }

  if (filterRow) {
    const fFrag = document.createDocumentFragment();
    for (let c = 0; c < categories.length; c++) {
      const cat = categories[c];
      const btn = createEl("button", c === 0 ? "filter-btn active" : "filter-btn", cat);
      btn.setAttribute("type", "button");
      btn.setAttribute("data-category", cat);
      fFrag.appendChild(btn);
    }
    filterRow.appendChild(fFrag);
  }

  function renderTerms() {
    clearEl(listEl);
    const q = currentQuery.trim().toLowerCase();

    const filtered = GLOSSARY_TERMS.filter((item) => {
      const catOk = activeCategory === "All" || item.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });

    if (countEl) {
      countEl.textContent = `Showing ${filtered.length} of ${GLOSSARY_TERMS.length} terms`;
    }

    if (filtered.length === 0) {
      listEl.appendChild(
        createEl(
          "div",
          "card",
          "No matching cyber terms found. Try another word like phishing, OTP, APK, or UPI."
        )
      );
      return;
    }

    const frag = document.createDocumentFragment();
    for (let i = 0; i < filtered.length; i++) {
      const entry = filtered[i];
      const card = createEl("article", "card mini-card");
      const header = createEl("div", "section-header");
      header.appendChild(createEl("h2", "", entry.term));
      header.appendChild(createEl("span", "section-tag", entry.category));
      card.appendChild(header);

      card.appendChild(createEl("p", "", entry.definition));

      const exBox = createEl("div", "example-box");
      exBox.appendChild(createEl("strong", "", "Example: "));
      exBox.appendChild(document.createTextNode(entry.example));
      card.appendChild(exBox);

      const actionNote = createEl("p", "scam-type-advice");
      actionNote.appendChild(createEl("strong", "", "What to do: "));
      actionNote.appendChild(document.createTextNode(entry.whatToDo));
      card.appendChild(actionNote);

      frag.appendChild(card);
    }

    listEl.appendChild(frag);
  }

  const handleDebouncedSearch = debounce((value) => {
    currentQuery = value;
    renderTerms();
    if (!badgeAwarded && currentQuery.trim().length >= 2) {
      badgeAwarded = true;
      markGlossaryExplored();
    }
  }, 200);

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      handleDebouncedSearch(searchInput.value);
    });
  }

  if (filterRow) {
    filterRow.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-category]");
      if (!btn) return;
      activeCategory = btn.getAttribute("data-category") || "All";
      const allBtns = filterRow.querySelectorAll("[data-category]");
      for (let i = 0; i < allBtns.length; i++) {
        allBtns[i].classList.toggle("active", allBtns[i] === btn);
      }
      renderTerms();
      if (!badgeAwarded && activeCategory !== "All") {
        badgeAwarded = true;
        markGlossaryExplored();
      }
    });
  }

  renderTerms();
}
