/**
 * js/ui/renderMulti.js — UI LAYER (lazy-loaded in Multi-Message Chat mode).
 * Renders the overall chat summary card plus per-message result cards
 * inside a DocumentFragment, capping stagger animations at the first 10 cards.
 */

import { createEl, clearEl } from "./utils.js";
import { ensureDelegation, buildSingleArticle } from "./render.js";

/**
 * Renders the multi-message chat summary and per-message breakdown cards.
 */
export function renderMultiMessageResults(resultsEl, items, meta = {}) {
  ensureDelegation(resultsEl);
  clearEl(resultsEl);

  let high = 0;
  let medium = 0;
  let low = 0;
  for (let i = 0; i < items.length; i++) {
    const code = items[i].result.levelCode;
    if (code === "high") high += 1;
    else if (code === "medium") medium += 1;
    else low += 1;
  }

  const frag = document.createDocumentFragment();
  const sumCard = createEl("article", "card multi-summary-card anim-slide-up");
  sumCard.appendChild(
    createEl("h2", "", `Chat Check Summary (${items.length} message${items.length === 1 ? "" : "s"})`)
  );

  const stats = createEl("div", "multi-summary-stats");
  stats.appendChild(createEl("span", "stat-pill stat-pill-high", `High Risk: ${high}`));
  stats.appendChild(createEl("span", "stat-pill stat-pill-medium", `Medium Risk: ${medium}`));
  stats.appendChild(createEl("span", "stat-pill stat-pill-low", `Low Risk: ${low}`));
  sumCard.appendChild(stats);

  let advice =
    "No common scam patterns stood out in this conversation. Still verify unexpected links or money requests independently.";
  if (high > 0) {
    advice =
      "High-risk messages were found in this chat. Avoid clicking links, installing apps, or sending money, and block the sender.";
  } else if (medium > 0) {
    advice =
      "Some messages show noticeable warning signs. Verify the caller or link through an official app before acting.";
  }
  sumCard.appendChild(createEl("p", "result-calm-message", advice));

  if (meta.wasCapped) {
    sumCard.appendChild(
      createEl(
        "p",
        "score-cap-note",
        `Checked the first ${items.length} of ${meta.totalFound} messages (limit: 30 messages per check).`
      )
    );
  }
  frag.appendChild(sumCard);

  const listWrap = createEl("div", "multi-msg-list");
  for (let j = 0; j < items.length; j++) {
    listWrap.appendChild(
      buildSingleArticle(items[j].text, items[j].result, {
        headingLabel: `Message ${items[j].index + 1} of ${items.length}`,
        staggerIndex: j
      })
    );
  }
  frag.appendChild(listWrap);

  resultsEl.appendChild(frag);
  resultsEl.classList.remove("hidden");
}
