/**
 * js/data/sources.js — DATA LAYER ONLY (no logic).
 * Holds clearly marked placeholders for official Indian cyber awareness
 * advisories and references populated by the project team.
 */

export const OFFICIAL_SOURCES = [
  {
    id: "src_i4c",
    organization: "Indian Cyber Crime Coordination Centre (I4C) / MHA",
    advisoryTitle: "[PLACEHOLDER] National Cyber Crime Helpline 1930 & Reporting Portal Advisory",
    urlPlaceholder: "https://cybercrime.gov.in (verify exact advisory circular path)",
    status: "Placeholder — team to add specific bulletin date & circular title used in project report",
    summary:
      "Covers 1930 helpline steps, Digital Arrest public warnings, and complaint documentation requirements."
  },
  {
    id: "src_rbi",
    organization: "Reserve Bank of India (RBI) — RBI Kehta Hai",
    advisoryTitle: "[PLACEHOLDER] RBI Public Awareness Booklet on KYC, OTP & Banking Frauds",
    urlPlaceholder: "https://rbi.org.in (verify exact RBI Kehta Hai campaign reference)",
    status: "Placeholder — team to verify exact RBI circular or booklet edition",
    summary:
      "Public awareness rules reminding citizens that banks never ask for OTPs, PINs, or CVVs via links or calls."
  },
  {
    id: "src_npci",
    organization: "National Payments Corporation of India (NPCI)",
    advisoryTitle: "[PLACEHOLDER] UPI Fraud Safety Guidelines (QR & Collect Requests)",
    urlPlaceholder: "https://npci.org.in (verify exact UPI safety guidelines URL)",
    status: "Placeholder — team to add exact UPI safety advisory title and date",
    summary:
      "Clarifies that entering a UPI PIN is only required to authorize outgoing money transfers, never to receive cashbacks or refunds."
  },
  {
    id: "src_certin",
    organization: "CERT-In / MeitY Cyber Swachhta Kendra",
    advisoryTitle: "[PLACEHOLDER] Advisory on Phishing SMS, APK Malware & Remote Access Apps",
    urlPlaceholder: "https://www.cert-in.org.in (verify exact advisory ID)",
    status: "Placeholder — team to insert exact CERT-In advisory number",
    summary:
      "Technical guidance on look-alike domains, side-loaded Android .apk packages, and remote screen-sharing abuse."
  }
];
