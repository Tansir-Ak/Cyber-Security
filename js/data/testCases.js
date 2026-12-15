/**
 * js/data/testCases.js — DATA LAYER ONLY (no logic).
 * Holds the 20 baseline test cases (10 scam + 10 genuine) used by test.html.
 */

export const TEST_CASES = [
  {
    id: 1,
    type: "Scam",
    scenario: "Bank KYC phishing + look-alike HTTP link",
    input:
      "URGENT: Your SBI KYC is pending. Account will be blocked today. Update now at http://sbi-kyc-verify.xyz",
    expectedLevel: "High"
  },
  {
    id: 2,
    type: "Scam",
    scenario: "Digital arrest impersonation + money transfer",
    input:
      "This is CBI Crime Branch. An illegal FedEx parcel with your Aadhaar was seized by customs. You are under digital arrest. Stay on Skype video call and transfer Rs 50,000 to verification account immediately.",
    expectedLevel: "High"
  },
  {
    id: 3,
    type: "Scam",
    scenario: "Malicious .apk link + URL shortener + HTTP",
    input:
      "Traffic Police e-Challan pending. Download APK to view photo: http://bit.ly/rto-challan.apk",
    expectedLevel: "High"
  },
  {
    id: 4,
    type: "Scam",
    scenario: "Remote-access app (AnyDesk) + OTP theft",
    input: "To receive your refund, install AnyDesk app and share the 6 digit OTP right now.",
    expectedLevel: "High"
  },
  {
    id: 5,
    type: "Scam",
    scenario: "URL '@' deception + password request",
    input:
      "Verify your HDFC netbanking password immediately at https://hdfcbank.com@verify-user.top/login",
    expectedLevel: "High"
  },
  {
    id: 6,
    type: "Scam",
    scenario: "Raw IP address login link + urgency",
    input: "Immediate action required: update your bank login at http://45.88.12.9/netbanking",
    expectedLevel: "High"
  },
  {
    id: 7,
    type: "Scam",
    scenario: "Punycode ('xn--') domain + account threat",
    input:
      "Notice: Your account will be suspended. Visit https://xn--sbi-update-9a.com to avoid heavy penalty.",
    expectedLevel: "High"
  },
  {
    id: 8,
    type: "Scam",
    scenario: "Excessive subdomains impersonating UIDAI",
    input: "Urgent Aadhaar update required today at https://login.kyc.verify.uidai.fake-portal.com",
    expectedLevel: "High"
  },
  {
    id: 9,
    type: "Scam",
    scenario: "Lottery / prize bait + processing fee",
    input:
      "Congratulations! You won Rs 25,00,000 in lucky draw. Pay processing fee Rs 1,999 to claim prize.",
    expectedLevel: "High"
  },
  {
    id: 10,
    type: "Scam",
    scenario: "Cashback bait + shortened link (borderline trap)",
    input: "Claim cashback reward on your festive recharge via https://bit.ly/festive-offer",
    expectedLevel: "Medium"
  },
  {
    id: 11,
    type: "Genuine",
    scenario: "Bank debit alert with 'Never share your OTP'",
    input:
      "Rs. 1,500.00 debited from A/c XX4321 on 14-Dec-26. Available bal Rs. 12,450. Never share your OTP or PIN with anyone.",
    expectedLevel: "Low"
  },
  {
    id: 12,
    type: "Genuine",
    scenario: "Official RBI / bank awareness message",
    input: "RBI awareness: Bank never asks for OTP, CVV, or ATM PIN over call, SMS, or email.",
    expectedLevel: "Low"
  },
  {
    id: 13,
    type: "Genuine",
    scenario: "Transactional login OTP SMS with warning",
    input: "Your OTP for login is 482910. Do not share this OTP with anyone.",
    expectedLevel: "Low"
  },
  {
    id: 14,
    type: "Genuine",
    scenario: "Official college .ac.in multi-subdomain notice",
    input: "Mid-semester exam timetable published on https://exam.portal.college.ac.in",
    expectedLevel: "Low"
  },
  {
    id: 15,
    type: "Genuine",
    scenario: "Official SBI website links",
    input: "Access internet banking at https://www.sbi.co.in or https://onlinesbi.sbi",
    expectedLevel: "Low"
  },
  {
    id: 16,
    type: "Genuine",
    scenario: "Official cybercrime reporting notice",
    input: "Report cyber fraud on https://cybercrime.gov.in or call 1930.",
    expectedLevel: "Low"
  },
  {
    id: 17,
    type: "Genuine",
    scenario: "Normal order shipment update",
    input: "Your Amazon order #402-1234 has been shipped and will arrive tomorrow by 7 PM.",
    expectedLevel: "Low"
  },
  {
    id: 18,
    type: "Genuine",
    scenario: "Genuine UPI payment confirmation SMS",
    input: "Rs. 250 paid to Rahul Kumar via UPI Ref 634892014512 on 14-Dec-26.",
    expectedLevel: "Low"
  },
  {
    id: 19,
    type: "Genuine",
    scenario: "Normal student chat containing 'train' (not TRAI)",
    input: "Hey, my train arrives at 3 PM, let's meet at the college library at 4 PM.",
    expectedLevel: "Low"
  },
  {
    id: 20,
    type: "Genuine",
    scenario: "Password alert warning + official support email",
    input:
      "Your password was changed. If you did not request this, do not share your password and email support@hdfcbank.com.",
    expectedLevel: "Low"
  }
];
