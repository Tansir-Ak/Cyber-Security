/**
 * js/data/scamTypes.js — DATA LAYER ONLY (no logic).
 * Holds scam category labels, short plain-English explanations, and tailored
 * next-step advice for each scam classification.
 */

export const SCAM_TYPES = {
  digital_arrest: {
    id: "digital_arrest",
    label: "Digital Arrest Scam",
    summary:
      "Impersonators pretend to be police, CBI, Customs, or NCB on calls or video chats to scare you into sending money.",
    advice:
      "Hang up immediately—no Indian police agency or court arrests citizens over video calls or asks for verification deposits."
  },
  fake_kyc: {
    id: "fake_kyc",
    label: "Fake KYC / Account Alert Scam",
    summary:
      "Scammers claim your bank KYC, SIM, PAN, or electricity connection will be cut unless you click a link or share OTPs.",
    advice:
      "Never open links in urgent KYC texts. Check your status only inside your official bank or provider app."
  },
  lottery: {
    id: "lottery",
    label: "Lottery / Prize Scam",
    summary:
      "Unexpected prize or lucky-draw messages ask for a fee, personal details, or link login to claim winnings.",
    advice:
      "You cannot win a contest you never entered, and real prizes never ask you to pay processing fees upfront."
  },
  job_scam: {
    id: "job_scam",
    label: "Fake Job / Task Scam",
    summary:
      "Promises of easy daily earnings, work-from-home tasks, or likes often ask for deposits or unknown app installs.",
    advice:
      "Legitimate employers never ask job applicants to pay registration fees, security deposits, or recharge tasks."
  },
  upi_refund: {
    id: "upi_refund",
    label: "UPI Refund / Cashback Scam",
    summary:
      "Tricks claiming a refund, cashback, or buyer payment try to make you scan a QR code or enter your UPI PIN.",
    advice:
      "Remember: entering your UPI PIN always sends money out—never scan a QR code or enter a PIN to receive money."
  },
  fake_courier: {
    id: "fake_courier",
    label: "Fake Courier / Challan Scam",
    summary:
      "Messages about stuck parcels, customs fees, or traffic e-challans try to push fake payment links or .apk files.",
    advice:
      "Track parcels only on the official courier website and never download .apk files sent over chat or SMS."
  },
  other: {
    id: "other",
    label: "Other Suspicious Pattern",
    summary:
      "This text contains warning signs commonly seen in online fraud attempts, even though it does not fit one single script.",
    advice:
      "Pause, avoid clicking links or sharing codes, and verify the sender independently through official channels."
  },
  none: {
    id: "none",
    label: "No Specific Scam Pattern Matched",
    summary:
      "No known scam pattern stood out in our rule list, though automated checks are never a guarantee.",
    advice:
      "Keep good habits: verify unexpected requests through official apps and never share OTPs, PINs, or passwords."
  }
};
