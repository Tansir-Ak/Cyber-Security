/**
 * js/core/scamType.js — CORE LOGIC LAYER.
 * Classifies an analyzed message into a friendly scam type label and tailored
 * advice from js/data/scamTypes.js without altering risk scores.
 */

import { SCAM_TYPES } from "../data/scamTypes.js";

const ARREST_AUTHORITY_REGEX =
  /\b(digital\s*arrest|cbi|ncb|enforcement directorate|crime branch|customs|arrest warrant|under arrest|supreme court|high court|skype|video call|do not disconnect|cyber police|trai|money laundering|narcotics)\b/i;
const COURIER_REGEX = /\b(parcel|courier|fedex|dhl|bluedart|delhivery|indiapost|challan|e-challan|delivery)\b/i;
const JOB_REGEX = /\b(part[\s-]*time|work from home|wfh|daily income|earn\s*rs|task\s*(?:job|income)|telegram\s*task|job\s*offer|hiring)\b/i;
const KYC_REGEX = /\b(kyc|sim|pan|aadhaar|electricity|power\s*cut|bank\s*account|netbanking|debit\s*card|credit\s*card)\b/i;
const UPI_REFUND_REGEX = /\b(upi|qr\s*code|cashback|refund|collect\s*request|paytm|phonepe|gpay)\b/i;
const LOTTERY_REGEX = /\b(lottery|lucky\s*draw|jackpot|prize\s*money|lucky\s*winner|you\s*(?:have\s*)?won)\b/i;

/**
 * Classifies a checked message into one of the categories in SCAM_TYPES.
 */
export function classifyScamType(rawText, analysisResult) {
  if (!analysisResult || analysisResult.isEmpty || analysisResult.findings.length === 0) {
    return SCAM_TYPES.none;
  }

  const firedIds = new Set(analysisResult.findings.map((f) => f.id));
  const text = typeof rawText === "string" ? rawText : "";

  if (firedIds.has("digital_arrest") && ARREST_AUTHORITY_REGEX.test(text)) {
    return SCAM_TYPES.digital_arrest;
  }

  if (
    COURIER_REGEX.test(text) &&
    (firedIds.has("apk_download_link") ||
      firedIds.has("apk_remote_app") ||
      firedIds.has("money_request") ||
      firedIds.has("url_shortener") ||
      firedIds.has("lookalike_domain") ||
      firedIds.has("no_https") ||
      firedIds.has("digital_arrest"))
  ) {
    return SCAM_TYPES.fake_courier;
  }

  if (firedIds.has("digital_arrest")) {
    return SCAM_TYPES.digital_arrest;
  }

  if (JOB_REGEX.test(text) && (firedIds.has("money_request") || firedIds.has("apk_remote_app") || firedIds.has("url_shortener") || firedIds.has("prize_refund_bait") || firedIds.has("urgency"))) {
    return SCAM_TYPES.job_scam;
  }

  if (LOTTERY_REGEX.test(text) && firedIds.has("prize_refund_bait")) {
    return SCAM_TYPES.lottery;
  }

  if (UPI_REFUND_REGEX.test(text) && (firedIds.has("prize_refund_bait") || firedIds.has("money_request") || firedIds.has("credential_request"))) {
    return SCAM_TYPES.upi_refund;
  }

  if (KYC_REGEX.test(text) && (firedIds.has("urgency") || firedIds.has("threats") || firedIds.has("credential_request") || firedIds.has("lookalike_domain"))) {
    return SCAM_TYPES.fake_kyc;
  }

  if (firedIds.has("prize_refund_bait")) {
    return SCAM_TYPES.lottery;
  }

  return SCAM_TYPES.other;
}
