/**
 * js/features/passwordDemo.js — FEATURE LOGIC.
 * Client-side password strength educational demo on tips.html.
 * Never saves or transmits typed text; clears field on page leave.
 */

import { animateBarScale } from "../ui/motion.js";
import { clearEl, createEl } from "../ui/utils.js";

const COMMON_WEAK_SUBSTRINGS = ["1234", "password", "qwerty", "admin", "letmein", "0000", "1111"];

export function evaluatePasswordStrength(pw) {
  const value = typeof pw === "string" ? pw : "";
  if (!value) {
    return {
      score: 0,
      label: "Start typing to test strength",
      levelCode: "low",
      tips: ["Use at least 12 characters mixing letters, numbers, and symbols (e.g. a 3-4 word passphrase)."]
    };
  }

  let score = 0;
  const tips = [];
  if (value.length >= 8) score += 20;
  else tips.push("Make it longer (aim for 12+ characters).");
  if (value.length >= 12) score += 25;
  else if (value.length >= 8) tips.push("Using 12+ characters gives much stronger protection.");

  if (/[a-z]/.test(value)) score += 10;
  else tips.push("Add lowercase letters.");

  if (/[A-Z]/.test(value)) score += 15;
  else tips.push("Add uppercase letters.");

  if (/\d/.test(value)) score += 15;
  else tips.push("Include numbers.");

  if (/[^a-zA-Z0-9]/.test(value)) score += 15;
  else tips.push("Include a symbol such as !, @, #, or %.");

  const lower = value.toLowerCase();
  if (COMMON_WEAK_SUBSTRINGS.some((sub) => lower.includes(sub))) {
    score = Math.min(score, 25);
    tips.unshift("Avoid common words or number sequences like 'password' or '1234'.");
  }

  const finalScore = Math.max(5, Math.min(100, score));
  let label = "Weak";
  let levelCode = "high";
  if (finalScore >= 75) {
    label = "Strong Practice Password";
    levelCode = "low";
  } else if (finalScore >= 45) {
    label = "Fair — Could Be Stronger";
    levelCode = "medium";
  }

  return {
    score: finalScore,
    label,
    levelCode,
    tips: tips.length > 0 ? tips : ["Great mix of length and character types. Never reuse passwords across banks and social apps."]
  };
}

export function initPasswordDemo() {
  const inputEl = document.getElementById("pw-demo-input");
  const toggleBtn = document.getElementById("pw-toggle-vis");
  const meterFill = document.getElementById("pw-meter-fill");
  const statusEl = document.getElementById("pw-strength-label");
  const tipsEl = document.getElementById("pw-tips-list");

  if (!inputEl || !meterFill || !statusEl || !tipsEl) return;

  function clearInputSafely() {
    inputEl.value = "";
    inputEl.setAttribute("type", "password");
  }

  function updateUI() {
    const res = evaluatePasswordStrength(inputEl.value);
    animateBarScale(meterFill, res.score / 100);
    meterFill.setAttribute("data-strength-level", res.levelCode);
    statusEl.textContent = `${res.label} (${res.score}/100)`;

    clearEl(tipsEl);
    const frag = document.createDocumentFragment();
    for (let i = 0; i < res.tips.length; i++) {
      frag.appendChild(createEl("li", "", res.tips[i]));
    }
    tipsEl.appendChild(frag);
  }

  inputEl.addEventListener("input", updateUI);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const showing = inputEl.getAttribute("type") === "text";
      inputEl.setAttribute("type", showing ? "password" : "text");
      toggleBtn.textContent = showing ? "Show" : "Hide";
    });
  }

  if (typeof window !== "undefined") {
    window.addEventListener("pagehide", clearInputSafely);
    window.addEventListener("beforeunload", clearInputSafely);
  }

  updateUI();
}
