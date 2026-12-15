/**
 * js/features/emergency.js — FEATURE LOGIC.
 * Interactive situation selector and ordered action checklist for emergency.html
 * ("I paid money", "I shared OTP or password", "I installed an app"). Zero storage.
 */

import { createEl, clearEl } from "../ui/utils.js";

const EMERGENCY_PLANS = {
  paid_money: {
    title: "If You Paid or Transferred Money",
    intro: "Stay calm and follow these steps in order—acting within the first few hours gives the best chance to put stolen money on hold.",
    steps: [
      "Stop talking and do not send any extra 'unlock', 'tax', or 'refund verification' payments.",
      "Call National Cyber Crime Helpline 1930 immediately with the transaction amount, time, and UTR / Reference ID.",
      "Call your bank's official customer care number (printed on your debit card or inside your official app) to freeze your account/UPI and raise a fraud dispute.",
      "File a detailed complaint online at cybercrime.gov.in and keep your Acknowledgement Number.",
      "Save screenshots of chat messages, caller numbers, UPI IDs, and bank SMS alerts without deleting them."
    ]
  },
  shared_secret: {
    title: "If You Shared an OTP, PIN, or Password",
    intro: "Do not panic—quickly locking down your banking login and credentials blocks follow-up transfers.",
    steps: [
      "Change your netbanking, UPI app passcode, and primary email passwords immediately from another clean device if possible.",
      "Call your bank's official helpline right away to temporarily block cards or pause netbanking/UPI access.",
      "Check your recent bank statement and SMS alerts for unfamiliar transactions.",
      "If any money left your account, call 1930 and file a complaint on cybercrime.gov.in right away.",
      "Turn on 2-Factor Authentication (2FA) using an authenticator app on your main email and social accounts."
    ]
  },
  installed_app: {
    title: "If You Installed an Unknown APK or Screen-Sharing App",
    intro: "Disconnect first so no one can watch your screen or forward SMS OTPs remotely.",
    steps: [
      "Turn OFF Wi-Fi and Mobile Data (or switch on Airplane Mode) right away to break any active remote connection.",
      "Open Phone Settings -> Apps and uninstall the suspicious app (e.g., unknown .apk, AnyDesk, TeamViewer, or QuickSupport). Check Device Admin Apps if uninstall is blocked.",
      "From a different trusted phone, call your bank to freeze netbanking/UPI and change passwords for banking and email.",
      "Turn OFF 'Install unknown apps' in Android settings for WhatsApp, Telegram, and browsers.",
      "If any transfer occurred or unknown calls keep harassing you, report via 1930 and cybercrime.gov.in."
    ]
  }
};

export function initEmergencyChecklist() {
  const buttonsWrap = document.getElementById("emergency-tabs");
  const panelEl = document.getElementById("emergency-steps-panel");
  if (!buttonsWrap || !panelEl) return;

  let activePlanKey = "paid_money";

  function renderPlan() {
    clearEl(panelEl);
    const plan = EMERGENCY_PLANS[activePlanKey] || EMERGENCY_PLANS.paid_money;
    const frag = document.createDocumentFragment();
    const wrap = createEl("div", "anim-fade-in");

    wrap.appendChild(createEl("h2", "quiz-question-text", plan.title));
    wrap.appendChild(createEl("p", "section-summary", plan.intro));

    const list = createEl("ol", "clean-list");
    for (let i = 0; i < plan.steps.length; i++) {
      const li = createEl("li", "emergency-step-row");
      const label = createEl("label", "emergency-check-label");
      const box = createEl("input");
      box.setAttribute("type", "checkbox");
      box.className = "emergency-checkbox";
      label.appendChild(box);
      label.appendChild(createEl("span", "", plan.steps[i]));
      li.appendChild(label);
      list.appendChild(li);
    }
    wrap.appendChild(list);

    const linksRow = createEl("div", "quiz-actions");
    const reportLink = createEl("a", "btn btn-primary", "Prepare Complaint Summary");
    reportLink.setAttribute("href", "report.html");
    linksRow.appendChild(reportLink);

    const helpLink = createEl("a", "btn btn-secondary", "Read 6-Step Help Guide");
    helpLink.setAttribute("href", "help.html");
    linksRow.appendChild(helpLink);
    wrap.appendChild(linksRow);

    frag.appendChild(wrap);
    panelEl.appendChild(frag);
  }

  buttonsWrap.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-emergency]");
    if (!btn) return;
    activePlanKey = btn.getAttribute("data-emergency") || "paid_money";
    const tabs = buttonsWrap.querySelectorAll("[data-emergency]");
    for (let i = 0; i < tabs.length; i++) {
      const match = tabs[i] === btn;
      tabs[i].classList.toggle("active", match);
      tabs[i].setAttribute("aria-pressed", match ? "true" : "false");
    }
    renderPlan();
  });

  renderPlan();
}
