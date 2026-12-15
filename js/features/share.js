/**
 * js/features/share.js — FEATURE LOGIC.
 * Formats a concise, WhatsApp-ready community warning without copying private
 * message contents or victim phone numbers, and copies via utils.copyText().
 */

import { copyText } from "../ui/utils.js";

export function buildWhatsappWarning(scamLabel, levelText, adviceText) {
  return [
    "*Cyber Safety Heads-Up*",
    `Pattern noticed: ${scamLabel || "Suspicious Message"} (${levelText || "Warning"})`,
    "",
    adviceText ||
      "Please pause before clicking unexpected links, sharing OTP/UPI PIN, or installing .apk files.",
    "",
    "Remember: Indian Police/CBI never put anyone under 'digital arrest' on video calls. In fraud emergencies call *1930* or report on cybercrime.gov.in."
  ].join("\n");
}

export async function copyWarningToClipboard(scamLabel, levelText, adviceText) {
  const warningText = buildWhatsappWarning(scamLabel, levelText, adviceText);
  return copyText(warningText);
}
