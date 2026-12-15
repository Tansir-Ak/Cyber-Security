/**
 * js/data/glossary.js — DATA LAYER ONLY (no logic).
 * Holds beginner-friendly explanations of common cyber safety and scam terms.
 */

export const GLOSSARY_TERMS = [
  {
    id: "phishing",
    term: "Phishing",
    category: "Message Scams",
    definition:
      "Fake emails, websites, or messages pretending to be your bank, delivery app, or college to trick you into typing passwords, PINs, or card details.",
    example: "http://sbi-kyc-verify.xyz asking for your netbanking login.",
    whatToDo: "Always open your official bank app or type the trusted domain yourself."
  },
  {
    id: "smishing",
    term: "Smishing (SMS Phishing)",
    category: "Message Scams",
    definition:
      "Phishing sent through SMS text messages—commonly disguised as bank KYC updates, electricity bill cuts, or courier delivery alerts.",
    example: "'Your power will be cut tonight unless you update bill at...'",
    whatToDo: "Ignore scary deadlines in SMS texts and verify directly in your utility app."
  },
  {
    id: "vishing",
    term: "Vishing (Voice Call Scam)",
    category: "Phone & Video",
    definition:
      "Voice or video calls where fraudsters impersonate bank staff, customer care, or government officers to pressure you into reading OTPs or sending money.",
    example: "'Calling from bank security—read the 6-digit OTP to stop a charge.'",
    whatToDo: "Hang up and dial the customer care number printed on your debit card."
  },
  {
    id: "digital_arrest",
    term: "Digital Arrest Scam",
    category: "Phone & Video",
    definition:
      "Extortion calls claiming a parcel or crime is linked to your Aadhaar, forcing you to stay on Skype/WhatsApp video while demanding 'verification' money.",
    example: "'You are under CBI digital arrest—do not hang up or tell family.'",
    whatToDo: "Hang up immediately. Digital arrest does not exist under Indian law."
  },
  {
    id: "apk",
    term: "APK File (.apk)",
    category: "App Threats",
    definition:
      "An Android app installer file. When shared outside Google Play Store on WhatsApp or Telegram, malicious .apk files can steal SMS OTPs and banking logins.",
    example: "RTO_eChallan.apk or Wedding_Invite.apk sent on chat.",
    whatToDo: "Never install .apk files from chats, links, or unknown websites."
  },
  {
    id: "remote_access",
    term: "Remote Access / Screen-Sharing App",
    category: "App Threats",
    definition:
      "Tools like AnyDesk or TeamViewer let another person view your screen or control taps. Scammers abuse them to watch your OTPs and make transfers.",
    example: "'Install AnyDesk and tell me the 9-digit pairing code for your refund.'",
    whatToDo: "Never install screen-sharing apps or share codes with strangers."
  },
  {
    id: "upi_collect",
    term: "UPI Collect Request / QR Payment Trap",
    category: "Payments",
    definition:
      "A request asking you to enter your UPI PIN or scan a QR code while pretending you are receiving money, cashback, or a marketplace deposit.",
    example: "'Scan this QR and type your PIN to accept Rs 2,000.'",
    whatToDo: "Decline collect requests from strangers. UPI PIN only sends money out."
  },
  {
    id: "lookalike_domain",
    term: "Look-Alike Domain (Typosquatting)",
    category: "Link Tricks",
    definition:
      "A fake website address spelling a famous brand slightly differently or attaching words like '-verify', '-kyc', '.xyz', or '.top'.",
    example: "sb1-login-help.top instead of sbi.co.in.",
    whatToDo: "Read the domain right before the first '/' carefully before opening any site."
  },
  {
    id: "url_shortener",
    term: "URL Shortener",
    category: "Link Tricks",
    definition:
      "Services like bit.ly or tinyurl.com turn long addresses into short codes, which scammers use to hide suspicious final websites or .apk files.",
    example: "http://bit.ly/free-kyc-update",
    whatToDo: "Be cautious with shortened links from unknown senders or urgent alerts."
  },
  {
    id: "at_trick",
    term: "'@' Symbol Redirect Trick",
    category: "Link Tricks",
    definition:
      "Putting a real bank name before '@' in a web link (like https://bank.com@fake.xyz) tricks your eye while sending browsers to fake.xyz.",
    example: "https://hdfcbank.com@verify-now.top",
    whatToDo: "Remember browsers ignore everything before '@' in the website authority."
  },
  {
    id: "otp",
    term: "OTP (One-Time Password)",
    category: "Account Security",
    definition:
      "A temporary secret code sent via SMS or app to confirm a login or payment. Only you should type it on an official page you opened.",
    example: "6-digit bank approval code for a card payment.",
    whatToDo: "Never share an OTP over phone, WhatsApp, or screen sharing."
  },
  {
    id: "two_factor",
    term: "Two-Factor Verification (2FA)",
    category: "Account Security",
    definition:
      "An extra sign-in check beyond your password—such as an authenticator app or hardware prompt—so a stolen password alone cannot enter your account.",
    example: "Signing in with password plus a 6-digit authenticator app code.",
    whatToDo: "Turn on 2FA for email, UPI/banking, and social accounts."
  }
];
