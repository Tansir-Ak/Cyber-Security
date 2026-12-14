/**
 * ============================================================================
 * CyberGuard India - Safe UI Controller (ui.js)
 * ============================================================================
 * Connects the Checker page (index.html) to CyberGuard.analyzeInput().
 *
 * Security rules followed in this file:
 *   1. Never use innerHTML (uses document.createElement and .textContent only).
 *   2. Never turn extracted user links into clickable <a> tags.
 *   3. Never store or transmit what the user types.
 */

(function (global) {
  "use strict";

  var SAMPLE_INPUTS = {
    phishing:
      "URGENT: Your SBI KYC is pending and your account will be blocked today. Update immediately at http://sbi-kyc-verify.xyz or share your OTP.",
    digital_arrest:
      "This is CBI Crime Branch. An illegal FedEx parcel linked to your Aadhaar was seized by customs. You are under digital arrest. Stay on Skype video call, do not disconnect, and transfer Rs 50,000 to verification account immediately.",
    genuine_otp:
      "Your OTP for netbanking login is 482910. Do not share this OTP, PIN, or CVV with anyone. Bank never asks for OTP over call or SMS."
  };

  /**
   * Small helper to create an element with an optional className and textContent.
   */
  function createEl(tagName, className, textValue) {
    var el = document.createElement(tagName);
    if (className) {
      el.className = className;
    }
    if (typeof textValue === "string") {
      el.textContent = textValue;
    }
    return el;
  }

  /**
   * Builds the top risk score summary card safely via DOM APIs.
   */
  function buildScoreSummary(result) {
    var summary = createEl("section", "score-summary level-" + result.levelCode);

    var header = createEl("div", "score-header");

    var numberGroup = createEl("div", "score-number-group");
    var scoreSpan = createEl("span", "score-value", String(result.score));
    var maxSpan = createEl("span", "score-max", "/ 100 Risk Score");
    numberGroup.appendChild(scoreSpan);
    numberGroup.appendChild(maxSpan);

    var badge = createEl("span", "level-badge", result.level + " (" + result.levelLabel + ")");

    header.appendChild(numberGroup);
    header.appendChild(badge);
    summary.appendChild(header);

    // Visual progress meter bar
    var track = createEl("div", "meter-track");
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    track.setAttribute("aria-valuenow", String(result.score));
    track.setAttribute("aria-label", "Risk score out of 100");

    var fill = createEl("div", "meter-fill");
    fill.style.width = result.score + "%";
    track.appendChild(fill);
    summary.appendChild(track);

    summary.appendChild(createEl("p", "score-summary-text", result.summaryText));

    if (result.rawScore > result.score) {
      summary.appendChild(
        createEl(
          "p",
          "score-cap-note",
          "Score capped at 100 (total indicator weight before cap: " + result.rawScore + ")."
        )
      );
    }

    summary.appendChild(createEl("p", "indication-note", result.disclaimer));

    return summary;
  }

  /**
   * Builds the plain-text extracted links card.
   * Links are NEVER rendered inside <a href> tags.
   */
  function buildExtractedLinksCard(extractedLinks) {
    var card = createEl("section", "card links-card");
    card.appendChild(
      createEl("h2", "", "Links Found (" + extractedLinks.length + " — Plain Text Only)")
    );
    card.appendChild(
      createEl(
        "p",
        "links-note",
        "Extracted links are shown strictly as non-clickable text so you cannot open them by mistake."
      )
    );

    var list = createEl("ul", "plain-link-list");
    for (var i = 0; i < extractedLinks.length; i++) {
      var item = createEl("li", "plain-link-item");
      var codeEl = createEl("code", "plain-link-code", extractedLinks[i]);
      item.appendChild(codeEl);
      list.appendChild(item);
    }

    card.appendChild(list);
    return card;
  }

  /**
   * Builds one warning sign explanation card.
   */
  function buildFindingCard(finding) {
    var extraClass = "";
    if (finding.category === "Dangerous Combination") {
      extraClass = " finding-combo";
    } else if (finding.category === "Suspicious Link") {
      extraClass = " finding-link";
    }

    var card = createEl("article", "finding-card" + extraClass);

    var topRow = createEl("div", "finding-top");
    topRow.appendChild(createEl("h3", "finding-title", finding.title));

    var meta = createEl("div", "finding-meta");
    meta.appendChild(createEl("span", "tag-category", finding.category));
    meta.appendChild(createEl("span", "tag-points", "+" + finding.weight + " pts"));
    topRow.appendChild(meta);
    card.appendChild(topRow);

    if (finding.matches && finding.matches.length > 0) {
      var matchBox = createEl("p", "finding-matches");
      var matchLabel = createEl("strong", "", "Detected: ");
      matchBox.appendChild(matchLabel);
      matchBox.appendChild(document.createTextNode(finding.matches.join(", ")));
      card.appendChild(matchBox);
    }

    var whyPara = createEl("p", "finding-detail");
    whyPara.appendChild(createEl("span", "finding-detail-label", "Why it matters: "));
    whyPara.appendChild(document.createTextNode(finding.whyItMatters));
    card.appendChild(whyPara);

    var nextPara = createEl("p", "finding-detail");
    nextPara.appendChild(createEl("span", "finding-detail-label", "What to do next: "));
    nextPara.appendChild(document.createTextNode(finding.whatToDoNext));
    card.appendChild(nextPara);

    return card;
  }

  /**
   * Builds the list of detected warning signs (or a clean low-indicator note).
   */
  function buildFindingsSection(findings) {
    var wrapper = createEl("section", "card");

    if (findings.length === 0) {
      wrapper.appendChild(createEl("h2", "findings-section-title", "Warning Signs Found (0)"));
      var emptyCard = createEl("article", "finding-card finding-neutral");
      emptyCard.appendChild(
        createEl("h3", "finding-title", "No Known Scam Patterns Matched Our Rule List")
      );

      var whyPara = createEl("p", "finding-detail");
      whyPara.appendChild(createEl("span", "finding-detail-label", "Why it matters: "));
      whyPara.appendChild(
        document.createTextNode(
          "Zero matched rules does not prove a message or link can be trusted. New scam scripts and unfamiliar links may not be in our keyword list."
        )
      );
      emptyCard.appendChild(whyPara);

      var nextPara = createEl("p", "finding-detail");
      nextPara.appendChild(createEl("span", "finding-detail-label", "What to do next: "));
      nextPara.appendChild(
        document.createTextNode(
          "Never share OTPs or PINs, verify requests directly inside your official bank or service app, and double-check sender numbers."
        )
      );
      emptyCard.appendChild(nextPara);

      wrapper.appendChild(emptyCard);
      return wrapper;
    }

    wrapper.appendChild(
      createEl("h2", "findings-section-title", "Warning Signs Found (" + findings.length + ")")
    );

    var list = createEl("div", "findings-list");
    for (var i = 0; i < findings.length; i++) {
      list.appendChild(buildFindingCard(findings[i]));
    }
    wrapper.appendChild(list);

    return wrapper;
  }

  /**
   * Builds an emergency guidance banner when risk level is Medium or High.
   */
  function buildEmergencyCallout() {
    var box = createEl("aside", "emergency-callout");
    box.appendChild(createEl("h3", "", "Already clicked, paid, or installed an unknown app?"));

    var textPara = createEl("p", "");
    textPara.appendChild(
      document.createTextNode(
        "Stop all contact immediately, do not make any more payments, preserve screenshots, call your bank to freeze your account/card, call 1930 (National Cyber Crime Helpline), and report at cybercrime.gov.in. "
      )
    );

    var helpLink = createEl("a", "", "View step-by-step Emergency Help ->");
    helpLink.setAttribute("href", "pages/help.html");
    textPara.appendChild(helpLink);

    box.appendChild(textPara);
    return box;
  }

  /**
   * Initializes event listeners once the DOM is loaded.
   */
  function initCheckerUI() {
    var form = document.getElementById("checker-form");
    var textarea = document.getElementById("suspicious-input");
    var checkBtn = document.getElementById("check-btn");
    var clearBtn = document.getElementById("clear-btn");
    var feedbackEl = document.getElementById("input-feedback");
    var resultsEl = document.getElementById("results-section");
    var sampleButtons = document.querySelectorAll("[data-sample]");

    if (!form || !textarea || !checkBtn || !clearBtn || !resultsEl) {
      return;
    }

    function showFeedback(message) {
      if (!feedbackEl) {
        return;
      }
      feedbackEl.textContent = message;
      feedbackEl.classList.remove("hidden");
    }

    function hideFeedback() {
      if (!feedbackEl) {
        return;
      }
      feedbackEl.textContent = "";
      feedbackEl.classList.add("hidden");
    }

    function clearResults() {
      resultsEl.textContent = "";
      resultsEl.classList.add("hidden");
    }

    function renderResults(result) {
      resultsEl.textContent = "";
      resultsEl.appendChild(buildScoreSummary(result));

      if (result.extractedLinks.length > 0) {
        resultsEl.appendChild(buildExtractedLinksCard(result.extractedLinks));
      }

      resultsEl.appendChild(buildFindingsSection(result.findings));

      if (result.levelCode === "medium" || result.levelCode === "high") {
        resultsEl.appendChild(buildEmergencyCallout());
      }

      resultsEl.classList.remove("hidden");
    }

    function runCheck() {
      var rawText = textarea.value;
      var result = global.CyberGuard.analyzeInput(rawText);

      if (result.isEmpty) {
        clearResults();
        showFeedback("Please paste an SMS, email message, or link before clicking Check.");
        textarea.focus();
        return;
      }

      hideFeedback();
      renderResults(result);
    }

    function handleClear() {
      textarea.value = "";
      hideFeedback();
      clearResults();
      textarea.focus();
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      runCheck();
    });

    clearBtn.addEventListener("click", handleClear);

    // Allow Ctrl+Enter (or Cmd+Enter) inside textarea as a quick Check shortcut
    textarea.addEventListener("keydown", function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        runCheck();
      }
    });

    // Wire optional sample demo buttons
    for (var i = 0; i < sampleButtons.length; i++) {
      sampleButtons[i].addEventListener("click", function () {
        var sampleKey = this.getAttribute("data-sample");
        if (sampleKey && SAMPLE_INPUTS[sampleKey]) {
          textarea.value = SAMPLE_INPUTS[sampleKey];
          runCheck();
        }
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCheckerUI);
  } else {
    initCheckerUI();
  }
})(window);
