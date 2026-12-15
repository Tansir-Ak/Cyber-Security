/**
 * js/data/quizData.js — DATA LAYER ONLY (no quiz logic).
 * Holds 10 realistic SMS/WhatsApp/email examples for the Spot the Scam quiz
 * (Scam vs Genuine classification with clear beginner explanations).
 */

export const QUIZ_QUESTIONS = [
  {
    topic: "Bank KYC SMS",
    question:
      "Message: 'URGENT: Your SBI KYC is pending and your account will be blocked today. Update now at http://sbi-kyc-verify.xyz'",
    options: ["Scam", "Genuine"],
    correctIndex: 0,
    explanation:
      "Scam signs: fake urgency ('blocked today'), unencrypted http://, and a look-alike domain (sbi-kyc-verify.xyz) instead of sbi.co.in or onlinesbi.sbi."
  },
  {
    topic: "Bank Login OTP",
    question:
      "Message: 'Your OTP for netbanking login is 482910. Never share this OTP, PIN, or CVV with anyone. Bank staff will never ask for OTP over call.'",
    options: ["Scam", "Genuine"],
    correctIndex: 1,
    explanation:
      "Genuine pattern: no suspicious links, no pressure to pay or click, and an explicit warning telling you never to share your OTP."
  },
  {
    topic: "Digital Arrest Call",
    question:
      "Message: 'This is CBI Crime Branch. An illegal FedEx parcel linked to your Aadhaar was seized. Stay on Skype video call under digital arrest and send Rs 45,000 for verification.'",
    options: ["Scam", "Genuine"],
    correctIndex: 0,
    explanation:
      "Scam signs: Indian police, CBI, Customs, and courts never arrest citizens on video calls or ask for verification money."
  },
  {
    topic: "College Circular",
    question:
      "Message: 'Reminder: Tomorrow's Data Structures lecture is moved from Room 204 to Lab 3 at 10:00 AM. Please check the official college notice board or campus portal.'",
    options: ["Scam", "Genuine"],
    correctIndex: 1,
    explanation:
      "Genuine pattern: everyday campus update asking you to verify through the official notice board or campus portal, with zero external links or payment requests."
  },
  {
    topic: "E-Challan APK",
    question:
      "Message: 'Traffic Police e-Challan pending Rs 1,000. Download photo receipt app immediately: http://bit.ly/rto-challan-pay.apk'",
    options: ["Scam", "Genuine"],
    correctIndex: 0,
    explanation:
      "Scam signs: shortened link + Android .apk file. Real traffic departments never ask you to install .apk apps over SMS or WhatsApp."
  },
  {
    topic: "UPI Collect Trick",
    question:
      "Message: 'Marketplace Buyer: Scan this QR code in Google Pay and enter your UPI PIN to receive Rs 3,500 advance into your bank account.'",
    options: ["Scam", "Genuine"],
    correctIndex: 0,
    explanation:
      "Scam signs: you never scan a QR code or enter your UPI PIN to receive money—your UPI PIN always sends money out."
  },
  {
    topic: "IRCTC Booking Confirmation",
    question:
      "Message: 'PNR 4521890312 Confirmed on Train 12951 for 20-Dec. View ticket status anytime on official IRCTC app or https://www.irctc.co.in.'",
    options: ["Scam", "Genuine"],
    correctIndex: 1,
    explanation:
      "Genuine pattern: informational booking message referencing an official .co.in domain over HTTPS, without asking for OTPs, PINs, or downloads."
  },
  {
    topic: "At-Sign Decoy Link",
    question:
      "Message: 'PAN-Aadhaar link incomplete! Verify immediately: https://incometaxindia.gov.in@verify-tax-user.top/login'",
    options: ["Scam", "Genuine"],
    correctIndex: 0,
    explanation:
      "Scam signs: deceptive '@' trick in the URL. Browsers ignore everything before '@' and actually open verify-tax-user.top."
  },
  {
    topic: "Electricity Account Debit Alert",
    question:
      "Message: 'Rs 650.00 debited from A/c XX4821 on 12-Dec for BESCOM bill via UPI. If you did not authorize this, contact your bank through the official app or helpline on your card.'",
    options: ["Scam", "Genuine"],
    correctIndex: 1,
    explanation:
      "Genuine pattern: standard debit receipt that directs you to your official bank app or card helpline rather than a stranger's link or mobile number."
  },
  {
    topic: "Remote App Refund Bait",
    question:
      "Message: 'Congratulations! Rs 8,999 cashback refund approved! Install AnyDesk now and share the 9-digit code with support before midnight.'",
    options: ["Scam", "Genuine"],
    correctIndex: 0,
    explanation:
      "Scam signs: fake cashback reward + remote-access app (AnyDesk) + deadline ('before midnight'). Screen-sharing apps let fraudsters watch OTPs and drain accounts."
  }
];
