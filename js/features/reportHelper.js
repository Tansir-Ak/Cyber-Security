/**
 * js/features/reportHelper.js — FEATURE LOGIC.
 * Builds a plain-text incident summary with a Copy button on report.html.
 * Zero storage, zero network calls; user inputs stay strictly in memory.
 */

import { copyText } from "../ui/utils.js";

export function formatReportSummary(fields) {
  const lines = [
    "CYBER INCIDENT SUMMARY (FOR BANK / 1930 / CYBERCRIME.GOV.IN)",
    "------------------------------------------------------------",
    `Date & Time: ${fields.dateTime || "Not specified"}`,
    `Caller / Sender / ID: ${fields.sender || "Not specified"}`,
    `Amount Lost (INR): ${fields.amount || "Rs 0 / No money lost"}`,
    `Transaction / UTR ID: ${fields.utr || "Not applicable / Not specified"}`,
    "",
    "What Happened:",
    fields.details || "No description provided.",
    "",
    "Checklist: Attach screenshots of messages/links and bank SMS alerts when filing."
  ];
  return lines.join("\n");
}

export function initReportHelper() {
  const form = document.getElementById("report-form");
  const dateInput = document.getElementById("rep-datetime");
  const senderInput = document.getElementById("rep-sender");
  const amountInput = document.getElementById("rep-amount");
  const utrInput = document.getElementById("rep-utr");
  const detailsInput = document.getElementById("rep-details");
  const outputEl = document.getElementById("report-preview");
  const copyBtn = document.getElementById("copy-report-btn");
  const clearBtn = document.getElementById("clear-report-btn");
  const statusEl = document.getElementById("copy-status-msg");

  if (!form || !outputEl) return;

  function buildCurrentText() {
    return formatReportSummary({
      dateTime: dateInput ? dateInput.value.trim() : "",
      sender: senderInput ? senderInput.value.trim() : "",
      amount: amountInput ? amountInput.value.trim() : "",
      utr: utrInput ? utrInput.value.trim() : "",
      details: detailsInput ? detailsInput.value.trim() : ""
    });
  }

  function updatePreview() {
    outputEl.textContent = buildCurrentText();
  }

  form.addEventListener("input", updatePreview);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    updatePreview();
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      updatePreview();
      try {
        await copyText(outputEl.textContent);
        if (statusEl) {
          statusEl.textContent = "Summary copied cleanly to clipboard.";
          statusEl.classList.remove("hidden");
        }
      } catch {
        if (statusEl) {
          statusEl.textContent = "Could not access clipboard—select and copy the box text manually.";
          statusEl.classList.remove("hidden");
        }
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      form.reset();
      if (statusEl) statusEl.classList.add("hidden");
      updatePreview();
    });
  }

  updatePreview();
}
