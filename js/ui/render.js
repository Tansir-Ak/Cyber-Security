/**
 * js/ui/render.js — UI LAYER.
 * Builds single-message Checker result cards inside a DocumentFragment
 * using createElement / createTextNode / textContent only (zero innerHTML).
 */

import { classifyScamType } from "../core/scamType.js";
import { findHighlightRanges } from "../core/highlighter.js";
import { createEl, clearEl, createSvgIcon } from "./utils.js";
import { animateBarScale, animateCounter } from "./motion.js";

const boundContainers = new WeakSet();
let nextPanelId = 0;

function setAttrs(el, attrs) {
  for (const key in attrs) {
    if (Object.prototype.hasOwnProperty.call(attrs, key)) el.setAttribute(key, String(attrs[key]));
  }
  return el;
}

function setStagger(el, index) {
  if (el && el.style && typeof el.style.setProperty === "function") el.style.setProperty("--stagger-index", String(index));
}

function summaryText(levelCode) {
  if (levelCode === "high") return "This message has several warning signs. Please don't click, pay, or reply.";
  if (levelCode === "medium") return "This message has a few warning signs. Please pause and verify through an official app or website before acting.";
  return "No common scam warning signs stood out here. Automated checks are not a guarantee, so please still verify before clicking links or sharing details.";
}

export function ensureDelegation(resultsEl) {
  if (!resultsEl || boundContainers.has(resultsEl) || typeof resultsEl.addEventListener !== "function") return;
  boundContainers.add(resultsEl);

  resultsEl.addEventListener("click", async (event) => {
    const t = event.target;
    const closest = t && typeof t.closest === "function" ? (sel) => t.closest(sel) : () => null;

    const shareBtn = closest("[data-share-warning]");
    if (shareBtn) {
      try {
        const { copyWarningToClipboard } = await import("../features/share.js");
        await copyWarningToClipboard(shareBtn.getAttribute("data-scam-label"), shareBtn.getAttribute("data-level-label"), shareBtn.getAttribute("data-advice"));
        shareBtn.textContent = "Copied WhatsApp Warning!";
      } catch {
        shareBtn.textContent = "Copy manually from result";
      }
      return;
    }
    if (closest("[data-print-result]")) {
      if (typeof window !== "undefined" && typeof window.print === "function") window.print();
      return;
    }
    const toggleBtn = closest("[data-why-toggle]");
    if (!toggleBtn) return;
    const panel = document.getElementById(toggleBtn.getAttribute("aria-controls") || "");
    if (!panel) return;
    const open = toggleBtn.getAttribute("aria-expanded") !== "true";
    toggleBtn.setAttribute("aria-expanded", String(open));
    panel.classList[open ? "add" : "remove"]("open");
  });
}

function buildResultBanner(result, scamType, headingLabel) {
  const banner = createEl("div", `result-banner level-${result.levelCode}`);
  if (headingLabel) banner.appendChild(createEl("p", "multi-msg-index", headingLabel));

  const top = createEl("div", "result-banner-top");
  const numGroup = createEl("div", "score-number-group");
  const scoreEl = createEl("span", "score-value", "0");
  numGroup.appendChild(scoreEl);
  numGroup.appendChild(createEl("span", "score-max", "/ 100 risk indication"));
  animateCounter(scoreEl, 0, result.score, 460);

  top.appendChild(numGroup);
  top.appendChild(createEl("span", result.levelCode === "high" ? "level-badge anim-gentle-shake" : "level-badge", `${result.level} Risk`));
  banner.appendChild(top);

  const track = setAttrs(createEl("div", "meter-track"), { role: "progressbar", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": result.score, "aria-label": "Risk indication score out of 100" });
  const fill = createEl("div", "meter-fill");
  track.appendChild(fill);
  banner.appendChild(track);
  animateBarScale(fill, result.score / 100);
  banner.appendChild(createEl("p", "result-calm-message", summaryText(result.levelCode)));

  if (scamType) {
    const typeBox = createEl("div", "scam-type-card");
    const hdr = createEl("div", "scam-type-header");
    hdr.appendChild(createEl("span", "scam-type-kicker", "Likely Pattern:"));
    hdr.appendChild(createEl("span", "scam-type-pill", scamType.label));
    typeBox.appendChild(hdr);
    typeBox.appendChild(createEl("p", "scam-type-summary", scamType.summary));
    typeBox.appendChild(createEl("p", "scam-type-advice", `Advice: ${scamType.advice}`));
    banner.appendChild(typeBox);
  }
  if (result.rawScore > result.score) banner.appendChild(createEl("p", "score-cap-note", `Score capped at 100 (combined weight: ${result.rawScore}).`));
  banner.appendChild(createEl("p", "indication-note", "Note: This score is only an automated indication based on known patterns, not a guarantee."));
  return banner;
}

function buildHighlightedBlock(rawText, result) {
  const ranges = findHighlightRanges(rawText, result);
  const block = createEl("section", "result-block");
  block.appendChild(createEl("h2", "", "Checked Message With Signals Marked"));

  const box = createEl("div", "highlighted-box");
  const p = createEl("p", "highlighted-text");
  if (ranges.length === 0) {
    p.appendChild(document.createTextNode(rawText));
  } else {
    let cursor = 0;
    for (let i = 0; i < ranges.length; i++) {
      const r = ranges[i];
      if (r.start > cursor) p.appendChild(document.createTextNode(rawText.slice(cursor, r.start)));
      const slice = rawText.slice(r.start, r.end);
      p.appendChild(setAttrs(createEl("mark", r.category === "link" ? "hl-mark hl-mark-link" : "hl-mark", slice), { title: r.label, "aria-label": `${slice} (${r.label})` }));
      cursor = r.end;
    }
    if (cursor < rawText.length) p.appendChild(document.createTextNode(rawText.slice(cursor)));
  }
  box.appendChild(p);

  if (ranges.length > 0) {
    const legend = createEl("div", "highlight-legend");
    for (const [cls, txt] of [["legend-swatch-text", "Flagged phrase"], ["legend-swatch-link", "Suspicious link"]]) {
      const item = createEl("span", "legend-item");
      item.appendChild(createEl("span", `legend-swatch ${cls}`));
      item.appendChild(document.createTextNode(txt));
      legend.appendChild(item);
    }
    box.appendChild(legend);
  }
  block.appendChild(box);
  return block;
}

function buildUrlPart(label, val, isSuspect, note) {
  const cell = createEl("div", isSuspect ? "url-part url-part-suspect" : "url-part");
  cell.appendChild(createEl("span", "url-part-label", isSuspect ? `${label} (${note || "Suspicious"})` : label));
  cell.appendChild(createEl("code", "url-part-code", val));
  return cell;
}

function buildLinksBlock(parsedLinks, extractedLinks) {
  const items = parsedLinks && parsedLinks.length > 0 ? parsedLinks : extractedLinks.map((raw) => ({ raw, flags: [], suspiciousParts: {} }));
  const block = createEl("section", "result-block");
  block.appendChild(createEl("h2", "", `Links Found & Breakdown (${items.length} — Plain Text Only)`));
  block.appendChild(createEl("p", "input-hint", "Links are shown as non-clickable text so you cannot open them by mistake."));

  const frag = document.createDocumentFragment();
  for (let i = 0; i < items.length; i++) {
    const parsed = items[i];
    const parts = parsed.suspiciousParts || {};
    const card = createEl("div", "url-breakdown-card");
    const rawLine = createEl("p", "url-raw-line");
    rawLine.appendChild(createEl("code", "plain-link-code", parsed.raw));
    card.appendChild(rawLine);

    if (parsed.domain || parsed.host) {
      const grid = createEl("div", "url-parts-row");
      if (parsed.scheme) grid.appendChild(buildUrlPart("Protocol", `${parsed.scheme}://`, parts.scheme, "Not encrypted"));
      if (parsed.hasAtInAuthority) grid.appendChild(buildUrlPart("Before @ (Ignored)", parsed.userinfo || "(empty)", parts.userinfo, "Decoy prefix"));
      grid.appendChild(buildUrlPart("Subdomain", parsed.subdomain || "(none)", parts.subdomain));
      grid.appendChild(buildUrlPart("Domain", parsed.domain || parsed.host || "(none)", parts.domain));
      grid.appendChild(buildUrlPart("Path", parsed.path || "/", parts.path));
      card.appendChild(grid);
    }
    frag.appendChild(card);
  }
  block.appendChild(frag);
  return block;
}

function buildWhyBlock(result) {
  const block = createEl("section", "result-block");
  const panelId = `why-score-panel-${++nextPanelId}`;
  const count = result.breakdown ? result.breakdown.length : 0;
  const label = count > 0 ? `Why this score? (${result.score}/100 from ${count} rule${count === 1 ? "" : "s"})` : "Why this score? (0 rules triggered)";
  block.appendChild(setAttrs(createEl("button", "why-toggle-btn", label), { type: "button", "aria-expanded": "false", "aria-controls": panelId, "data-why-toggle": "true" }));

  const panel = setAttrs(createEl("div", "why-panel"), { id: panelId });
  if (count === 0) {
    panel.appendChild(createEl("p", "warning-item-why", "None of our text or link risk rules matched, so the starting score stayed at 0."));
  } else {
    const list = createEl("ul", "why-list");
    const frag = document.createDocumentFragment();
    for (let i = 0; i < result.breakdown.length; i++) {
      const e = result.breakdown[i];
      const row = createEl("li", "why-row");
      row.appendChild(createEl("span", "", `${e.title} (${e.category})`));
      row.appendChild(createEl("span", "why-points", `+${e.points} pts`));
      frag.appendChild(row);
    }
    const tot = createEl("li", "why-row why-row-total");
    tot.appendChild(createEl("span", "", result.rawScore > result.score ? `Combined points (${result.rawScore}) capped at 100` : "Total Risk Indication Score"));
    tot.appendChild(createEl("span", "why-points", `${result.score} / 100`));
    frag.appendChild(tot);
    list.appendChild(frag);
    panel.appendChild(list);
  }
  block.appendChild(panel);
  return block;
}

function buildWarningsBlock(findings) {
  const block = createEl("section", "result-block");
  block.appendChild(createEl("h2", "", `Warning Signs Found (${findings.length})`));
  const list = createEl("ul", "warning-sign-list");
  const frag = document.createDocumentFragment();

  if (findings.length === 0) {
    const li = createEl("li", "warning-sign-item anim-stagger-item");
    setStagger(li, 0);
    li.appendChild(createSvgIcon("info", "warning-item-icon", 22));
    const c = createEl("div", "warning-item-content");
    c.appendChild(createEl("h3", "warning-item-title", "No known scam phrases or risky link tricks matched"));
    c.appendChild(createEl("p", "warning-item-why", "Scammers regularly invent new wording, so a low score does not prove a message can be trusted."));
    li.appendChild(c);
    frag.appendChild(li);
  } else {
    for (let i = 0; i < findings.length; i++) {
      const f = findings[i];
      const li = createEl("li", i < 10 ? "warning-sign-item anim-stagger-item" : "warning-sign-item");
      if (i < 10) setStagger(li, i);
      li.appendChild(createSvgIcon(f.category === "Suspicious Link" ? "link" : "alert", "warning-item-icon", 22));
      const c = createEl("div", "warning-item-content");
      const hdr = createEl("div", "warning-item-header");
      hdr.appendChild(createEl("h3", "warning-item-title", f.title));
      hdr.appendChild(createEl("span", "tag-points", `+${f.weight} pts`));
      c.appendChild(hdr);
      if (f.matches && f.matches.length > 0) c.appendChild(createEl("p", "warning-item-matches", `Matched: ${f.matches.join(", ")}`));
      c.appendChild(createEl("p", "warning-item-why", f.whyItMatters));
      li.appendChild(c);
      frag.appendChild(li);
    }
  }
  list.appendChild(frag);
  block.appendChild(list);
  return block;
}

function buildStepsBlock(result) {
  const box = createEl("section", "next-steps-box");
  box.appendChild(createEl("h3", "", "What should I do now?"));
  const ul = createEl("ul", "clean-list");
  const frag = document.createDocumentFragment();
  const seen = new Set();

  for (let i = 0; i < result.findings.length; i++) {
    const step = result.findings[i].whatToDoNext;
    if (step && !seen.has(step)) {
      seen.add(step);
      frag.appendChild(createEl("li", "", step));
    }
  }
  if (result.findings.length === 0) {
    frag.appendChild(createEl("li", "", "Verify unexpected requests directly through your official bank app, college portal, or service website."));
    frag.appendChild(createEl("li", "", "Never share OTPs, UPI PINs, or passwords with anyone—even if they sound polite or urgent."));
  }
  ul.appendChild(frag);
  box.appendChild(ul);

  if (result.levelCode === "medium" || result.levelCode === "high") {
    const p = createEl("p", "help-inline-cta");
    p.appendChild(document.createTextNode("Already clicked, transferred money, or installed an app? Take calm action right away: "));
    p.appendChild(setAttrs(createEl("a", "", "Open 6-step Get Help guide ->"), { href: "help.html" }));
    box.appendChild(p);
  }
  return box;
}

export function buildSingleArticle(rawText, result, options = {}) {
  const scamType = classifyScamType(rawText, result);
  const useStagger = typeof options.staggerIndex === "number" && options.staggerIndex < 10;
  const card = createEl("article", useStagger ? "result-card anim-stagger-item" : "result-card anim-slide-up");
  if (useStagger) setStagger(card, options.staggerIndex);

  card.appendChild(buildResultBanner(result, scamType, options.headingLabel));
  const body = createEl("div", "result-body");
  if (typeof rawText === "string" && rawText.trim()) body.appendChild(buildHighlightedBlock(rawText, result));
  if (result.extractedLinks && result.extractedLinks.length > 0) body.appendChild(buildLinksBlock(result.parsedLinks, result.extractedLinks));
  body.appendChild(buildWhyBlock(result));
  body.appendChild(buildWarningsBlock(result.findings));
  body.appendChild(buildStepsBlock(result));

  const actions = createEl("div", "result-actions-row");
  actions.appendChild(setAttrs(createEl("button", "btn btn-secondary", "Copy WhatsApp Warning"), {
    type: "button",
    "data-share-warning": "true",
    "data-scam-label": scamType ? scamType.label : "Scam Check",
    "data-level-label": `${result.level} Risk`,
    "data-advice": scamType ? scamType.advice : ""
  }));
  actions.appendChild(setAttrs(createEl("button", "btn btn-secondary", "Print / Save Result"), { type: "button", "data-print-result": "true" }));
  body.appendChild(actions);

  card.appendChild(body);
  return card;
}

/**
 * Renders a single-message result card into resultsEl using one DocumentFragment.
 */
export function renderCheckerResults(resultsEl, result, rawText = "") {
  ensureDelegation(resultsEl);
  clearEl(resultsEl);
  const frag = document.createDocumentFragment();
  frag.appendChild(buildSingleArticle(rawText, result));
  resultsEl.appendChild(frag);
  resultsEl.classList.remove("hidden");
}
