/**
 * js/core/multiMessage.js — CORE LOGIC LAYER.
 * Splits a pasted chat log into separate messages by blank lines or common
 * sender lines (e.g., WhatsApp timestamps or "Sender:" prefixes), capped at 30.
 */

export const MAX_MULTI_MESSAGES = 30;

// Matches WhatsApp exports ("[15/12, 10:30] Name: msg" or "15/12/26, 10:30 am - Name: msg")
// or simple chat prefixes ("Sender:", "User 1:", "Caller:", "+91 9876543210:")
const SENDER_LINE_REGEX =
  /^(?:\[?\d{1,2}[\/-]\d{1,2}(?:[\/-]\d{2,4})?,?\s*\d{1,2}:\d{2}(?:\s*[ap]m)?\]?\s*[-–]?\s*[^:\n]{1,40}:\s*|[A-Za-z][A-Za-z0-9 _.-]{1,28}:\s+|\+?\d[\d\s-]{6,15}:\s+)/;
const NON_SENDER_PREFIX_REGEX =
  /^(?:urgent|warning|notice|note|alert|important|info|example|tip|subject|update|action|link|http|https)\s*:/i;

function isSenderLine(trimmedLine) {
  if (NON_SENDER_PREFIX_REGEX.test(trimmedLine)) {
    return false;
  }
  return SENDER_LINE_REGEX.test(trimmedLine);
}

/**
 * Splits raw chat text into individual non-empty messages, capped at MAX_MULTI_MESSAGES.
 */
export function splitMultiMessages(rawText) {
  if (typeof rawText !== "string" || !rawText.trim()) {
    return { messages: [], totalFound: 0, wasCapped: false };
  }

  const normalized = rawText.replace(/\r\n/g, "\n").trim();
  const lines = normalized.split("\n");

  // Detect whether input uses explicit sender prefixes or blank-line blocks
  let senderLineCount = 0;
  for (let i = 0; i < lines.length; i++) {
    if (isSenderLine(lines[i].trim())) {
      senderLineCount++;
    }
  }

  let rawMessages = [];

  if (senderLineCount >= 2) {
    let current = "";
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) {
        if (current) {
          rawMessages.push(current);
          current = "";
        }
        continue;
      }
      if (isSenderLine(line)) {
        if (current) rawMessages.push(current);
        current = line;
      } else {
        current = current ? `${current}\n${line}` : line;
      }
    }
    if (current) rawMessages.push(current);
  } else {
    // Split on one or more blank lines
    const blocks = normalized.split(/\n\s*\n+/);
    if (blocks.length > 1) {
      rawMessages = blocks.map((b) => b.trim()).filter((b) => b.length > 0);
    } else {
      // Fallback: if single block has multiple non-empty lines, split per line
      rawMessages = lines.map((l) => l.trim()).filter((l) => l.length > 0);
    }
  }

  const totalFound = rawMessages.length;
  const wasCapped = totalFound > MAX_MULTI_MESSAGES;
  const messages = rawMessages.slice(0, MAX_MULTI_MESSAGES);

  return { messages, totalFound, wasCapped };
}
