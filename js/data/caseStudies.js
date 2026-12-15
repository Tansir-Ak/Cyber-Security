/**
 * js/data/caseStudies.js — DATA LAYER ONLY (no logic).
 * Holds weekly rotating case studies for Scam of the Week on learn.html.
 */

export const WEEKLY_CASE_STUDIES = [
  {
    id: "case_digital_arrest_fedex",
    title: "The Fake Customs & 'Digital Arrest' Video Call",
    scamType: "Digital Arrest Extortion",
    summary:
      "A caller pretending to be from courier security or CBI claims an illegal parcel was booked in your Aadhaar name and demands staying on Skype video call.",
    sampleMessage:
      "This is Mumbai Crime Branch. A FedEx parcel linked to your Aadhaar was seized with illegal items. You are under digital arrest on Skype. Do not disconnect or tell anyone—transfer Rs 50,000 for verification.",
    warningSigns: [
      "Creates panic with 'seized parcel' and legal threat wording",
      "Forces secrecy ('do not tell anyone' / stay locked on video)",
      "Asks for a 'verification deposit' via bank transfer"
    ],
    takeaway:
      "Hang up right away. Real agencies in India never conduct digital arrests over video calls."
  },
  {
    id: "case_challan_apk",
    title: "Fake Traffic E-Challan .APK Attachment",
    scamType: "Malicious Android App",
    summary:
      "A message warns about an unpaid traffic fine and tells the driver to open an attached '.apk' file instead of checking the official Parivahan portal.",
    sampleMessage:
      "URGENT RTO Notice: Pending e-Challan Rs 1,000 on your vehicle. View violation photo immediately by downloading http://bit.ly/rto-challan-pay.apk.",
    warningSigns: [
      "Uses a shortened link to hide the hosting address",
      "Points directly to an Android .apk installer file",
      "Uses urgency instead of directing you to parivahan.gov.in"
    ],
    takeaway:
      "Check traffic challans only on official government portals—never install .apk files from chat."
  },
  {
    id: "case_upi_qr_buyer",
    title: "Second-Hand Buyer QR Refund Trap",
    scamType: "UPI Collect / QR Scam",
    summary:
      "Someone pretending to buy furniture or books online sends a QR code claiming scanning it and entering your UPI PIN will deposit an advance.",
    sampleMessage:
      "I am sending Rs 4,500 advance now! Scan this QR code in PhonePe and enter your 4-digit UPI PIN immediately to accept the payment.",
    warningSigns: [
      "Asks you to scan a QR code and enter a UPI PIN to receive money",
      "Pressures you to approve right away before 'the request expires'"
    ],
    takeaway:
      "You only enter a UPI PIN when money leaves your account—never to receive funds."
  },
  {
    id: "case_bank_kyc_lookalike",
    title: "Bank Account KYC Expiry Alert with Look-Alike URL",
    scamType: "Fake KYC Phishing",
    summary:
      "An SMS claims your bank account or PAN KYC will lock tonight unless you tap an http:// link mimicking your bank's name.",
    sampleMessage:
      "Dear Customer, your SBI KYC expires today and netbanking will be suspended! Update immediately at http://sbi-kyc-verify.xyz or submit your OTP.",
    warningSigns: [
      "Artificial deadline ('expires today' / 'suspended')",
      "Look-alike domain ending in .xyz over unencrypted http://",
      "Asks to submit OTP or card details outside your official bank app"
    ],
    takeaway:
      "Always verify account status directly inside your official bank mobile app."
  }
];
