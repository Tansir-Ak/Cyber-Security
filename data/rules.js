/**
 * ============================================================================
 * CyberGuard India - Detection Rules & Weights (rules.js)
 * ============================================================================
 * All keywords, patterns, domain lists, and risk weights are stored here in
 * one place so students and reviewers can easily inspect or adjust them
 * without changing the analysis engine code in analyzer.js.
 *
 * Compatibility note:
 * Uses a plain browser global object (window.CyberGuard) instead of ES modules
 * so the app works when opening index.html directly (file://) and on GitHub Pages.
 */

(function (global) {
  "use strict";

  var CyberGuard = global.CyberGuard || {};

  /**
   * Score boundaries used to turn a 0-100 number into a risk level.
   * Note: We never label any score as "safe". Even Low (0-29) is only an indication.
   */
  var SCORE_THRESHOLDS = {
    LOW_MAX: 29,
    MEDIUM_MAX: 59,
    MAX_SCORE: 100
  };

  /**
   * Protective / awareness phrases.
   * When a sentence/clause contains one of these phrases (for example:
   * "Never share your OTP with anyone" or "Bank never asks for PIN"),
   * rules with respectSafeWarning: true skip that clause so genuine bank
   * alerts do not trigger false warnings.
   */
  var SAFE_WARNING_PHRASES = [
    "never share",
    "do not share",
    "don't share",
    "dont share",
    "not share",
    "never reveal",
    "do not reveal",
    "never ask",
    "never asks",
    "does not ask",
    "doesn't ask",
    "will never ask",
    "won't ask",
    "never tell",
    "do not tell",
    "don't tell",
    "never disclose",
    "do not disclose",
    "never give",
    "do not give",
    "never forward",
    "do not forward",
    "never send",
    "do not send",
    "never transfer",
    "do not transfer",
    "never pay",
    "do not pay",
    "keep confidential",
    "keep it secret",
    "keep secret",
    "keep private",
    "beware of",
    "stay alert",
    "did not request",
    "didn't request",
    "if someone asks",
    "report if anyone"
  ];

  /**
   * Text-based scam indicator rules.
   * Each rule adds its weight once if any phrase or regex pattern matches.
   */
  var TEXT_RULES = [
    {
      id: "urgency",
      title: "Urgency and Panic Tactics",
      category: "Text Pattern",
      weight: 18,
      respectSafeWarning: false,
      phrases: [
        "urgent",
        "urgently",
        "immediately",
        "immediate action",
        "act now",
        "within 2 hours",
        "within 24 hours",
        "within 1 hour",
        "within 30 minutes",
        "expires today",
        "expiring today",
        "expires soon",
        "last warning",
        "final warning",
        "final notice",
        "last chance",
        "deadline",
        "limited time",
        "right now",
        "kyc pending",
        "kyc expired",
        "kyc update required",
        "update your kyc",
        "sim will be deactivated",
        "sim will be blocked",
        "number will be disconnected",
        "electricity will be disconnected",
        "power will be disconnected"
      ],
      patterns: [],
      whyItMatters:
        "Scammers push fake deadlines so you panic and click or pay quickly before stopping to verify or ask someone you trust.",
      whatToDoNext:
        "Slow down. Genuine banks, telecom providers, and government offices do not force split-second action through threatening messages."
    },
    {
      id: "threats",
      title: "Threats, Account Freeze, or Legal Intimidation",
      category: "Text Pattern",
      weight: 25,
      respectSafeWarning: true,
      phrases: [
        "legal action",
        "court case",
        "court notice",
        "summons",
        "arrested",
        "arrest warrant",
        "non-bailable",
        "fir registered",
        "fir against",
        "police complaint",
        "account frozen",
        "account will be frozen",
        "account blocked",
        "account will be blocked",
        "account suspended",
        "account will be suspended",
        "debit frozen",
        "seized",
        "confiscated",
        "heavy penalty",
        "legal penalty",
        "prosecution",
        "money laundering",
        "illegal transaction",
        "blacklisted",
        "jail",
        "imprisonment",
        "aadhaar blocked",
        "aadhaar suspended",
        "pan blocked",
        "pan suspended"
      ],
      patterns: [],
      whyItMatters:
        "Fear of losing bank access or facing police/court action is a classic trick to make victims obey without checking facts.",
      whatToDoNext:
        "Do not reply or panic. Check your account status directly inside your official banking app or by visiting your bank branch."
    },
    {
      id: "credential_request",
      title: "Request for OTP, PIN, Password, or Card Details",
      category: "Text Pattern",
      weight: 32,
      respectSafeWarning: true,
      phrases: [
        "otp required",
        "pin required",
        "password required",
        "login details",
        "card details",
        "banking details",
        "enter your card number",
        "share cvv",
        "enter cvv",
        "provide cvv",
        "share upi pin",
        "enter upi pin",
        "share mpin",
        "enter mpin"
      ],
      patterns: [
        /* Matches action verbs asking for OTP, PIN, CVV, or password inside a clause */
        /\b(share|send|enter|submit|provide|verify|confirm|tell|give|forward|type|input|update|validate)\b[^.!?\n,;]{0,35}\b(otp|pin|upi\s*pin|atm\s*pin|mpin|cvv|password|passcode)\b/i
      ],
      whyItMatters:
        "Anyone who gets your OTP, UPI PIN, ATM PIN, CVV, or password can empty your bank account or take over your accounts.",
      whatToDoNext:
        "Never share OTPs, PINs, CVVs, or passwords on calls, chats, or unknown web forms—even if the person claims to be from your bank or police."
    },
    {
      id: "prize_refund_bait",
      title: "Prize, Cashback, Lottery, or Fake Refund Bait",
      category: "Text Pattern",
      weight: 22,
      respectSafeWarning: false,
      phrases: [
        "congratulations",
        "you won",
        "you have won",
        "lucky winner",
        "lottery",
        "lucky draw",
        "jackpot",
        "prize money",
        "claim prize",
        "claim your prize",
        "claim reward",
        "claim your reward",
        "claim cashback",
        "cashback reward",
        "cashback offer",
        "receive cashback",
        "unclaimed refund",
        "income tax refund",
        "tax refund",
        "refund pending",
        "claim refund",
        "claim your refund",
        "receive your refund",
        "receive refund",
        "scratch card",
        "free gift",
        "won rs",
        "lakh prize",
        "crore prize"
      ],
      patterns: [],
      whyItMatters:
        "Unexpected prizes, tax refunds, or big cashbacks are used as bait to lure users onto fake payment pages or collect-request traps.",
      whatToDoNext:
        "Ignore unexpected reward claims. You never need to pay a fee, click a strange link, or enter a UPI PIN to receive money or a refund."
    },
    {
      id: "digital_arrest",
      title: "Digital Arrest / Official Impersonation Claim",
      category: "Text Pattern",
      weight: 35,
      respectSafeWarning: true,
      phrases: [
        "digital arrest",
        "digitally arrested",
        "house arrest",
        "video call interrogation",
        "stay on video call",
        "stay on skype",
        "skype interrogation",
        "do not disconnect",
        "do not cut the call",
        "remain on call",
        "keep camera on",
        "cbi",
        "ncb",
        "narcotics bureau",
        "enforcement directorate",
        "crime branch",
        "cyber crime cell",
        "cyber cell",
        "trai",
        "customs officer",
        "customs department",
        "customs seizure",
        "mumbai police",
        "delhi police",
        "police officer",
        "supreme court order",
        "illegal parcel",
        "drugs in parcel",
        "fedex parcel",
        "dhl parcel",
        "aadhaar misuse",
        "sim misuse",
        "virtual court"
      ],
      patterns: [
        /\b(police|customs|cbi|ncb|ed)\b[^.!?\n,;]{0,25}\b(call|calling|warrant|case|parcel|officer|department|notice)\b/i
      ],
      whyItMatters:
        "There is NO such thing as a 'digital arrest' under Indian law. Scammers impersonate CBI, Police, Customs, NCB, or TRAI to intimidate victims on video calls.",
      whatToDoNext:
        "Disconnect the call immediately. Do not stay on camera, do not share IDs, and verify independently with local police or call 1930."
    },
    {
      id: "money_request",
      title: "Money Transfer, Fee, or UPI Payment Request",
      category: "Text Pattern",
      weight: 30,
      respectSafeWarning: true,
      phrases: [
        "transfer money",
        "send money",
        "pay fee",
        "processing fee",
        "registration fee",
        "clearance fee",
        "customs fee",
        "bail amount",
        "penalty amount",
        "fine amount",
        "security deposit",
        "verification account",
        "custody account",
        "escrow account",
        "rbi account",
        "pay now",
        "make payment",
        "pay via upi",
        "send via upi",
        "scan qr to receive",
        "enter pin to receive",
        "approve collect",
        "accept payment request",
        "upi collect"
      ],
      patterns: [
        /\b(transfer|send|pay|deposit)\b[^.!?\n,;]{0,25}\b(rs\.?|inr|rupees|amount|money|fee|funds)\b/i
      ],
      whyItMatters:
        "Real police, courts, and customs never ask you to transfer money to a 'verification' or 'custody' account, and UPI PIN is ONLY for sending money—never receiving.",
      whatToDoNext:
        "Stop all payments immediately. Never scan a QR code or enter your UPI PIN to receive money or clear a fake case."
    },
    {
      id: "apk_remote_app",
      title: "Prompt to Install APK or Remote-Access App",
      category: "Text Pattern",
      weight: 35,
      respectSafeWarning: true,
      phrases: [
        "anydesk",
        "teamviewer",
        "quicksupport",
        "quick support",
        "rustdesk",
        "ultraviewer",
        "ammyy",
        "airdroid",
        "screen share",
        "share your screen",
        "remote access",
        "remote support",
        "remote control app",
        "install apk",
        "download apk",
        "apk file",
        ".apk",
        "unknown sources",
        "install this app",
        "download this app",
        "update via apk",
        "challan apk"
      ],
      patterns: [],
      whyItMatters:
        "Unknown APK files can steal SMS OTPs and banking logins, while remote-access apps let scammers watch your screen and control your phone.",
      whatToDoNext:
        "Never install .apk files sent over WhatsApp, SMS, or Telegram, and never install screen-sharing apps for strangers or caller support."
    }
  ];

  /**
   * Official trusted domain allowlist for Indian banks, UPI, government
   * services, and major platforms (checked strictly by domain suffix/exact host).
   */
  var OFFICIAL_DOMAINS = [
    "sbi.co.in",
    "onlinesbi.sbi",
    "sbi.bank.in",
    "hdfcbank.com",
    "icicibank.com",
    "axisbank.com",
    "kotak.com",
    "pnbindia.in",
    "bankofbaroda.in",
    "canarabank.com",
    "unionbankofindia.co.in",
    "paytm.com",
    "phonepe.com",
    "npci.org.in",
    "bhimupi.org.in",
    "uidai.gov.in",
    "incometax.gov.in",
    "parivahan.gov.in",
    "cybercrime.gov.in",
    "indiapost.gov.in",
    "epfindia.gov.in",
    "irctc.co.in",
    "rbi.org.in",
    "cert-in.org.in",
    "amazon.in",
    "amazon.com",
    "flipkart.com",
    "google.com",
    "microsoft.com",
    "apple.com",
    "whatsapp.com"
  ];

  /**
   * Official Indian government and recognized academic domain suffixes.
   * Example: exam.portal.college.ac.in ends in ".ac.in".
   */
  var OFFICIAL_PUBLIC_SUFFIXES = [
    ".gov.in",
    ".nic.in",
    ".ac.in",
    ".edu.in",
    ".res.in"
  ];

  /**
   * Two-part top-level domains so subdomain counting does not miscount
   * legitimate domains like www.sbi.co.in or exam.portal.college.ac.in.
   */
  var TWO_PART_TLDS = [
    "co.in",
    "gov.in",
    "nic.in",
    "ac.in",
    "edu.in",
    "org.in",
    "net.in",
    "res.in",
    "firm.in",
    "gen.in",
    "ind.in",
    "bank.in",
    "co.uk",
    "org.uk",
    "ac.uk",
    "gov.uk",
    "com.au",
    "edu.au",
    "co.jp",
    "com.sg"
  ];

  /**
   * Common URL shortener domains that hide the real destination website.
   */
  var SHORTENER_DOMAINS = [
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "rb.gy",
    "is.gd",
    "cutt.ly",
    "ow.ly",
    "shorturl.at",
    "tiny.cc",
    "buff.ly",
    "rebrand.ly",
    "short.io",
    "soo.gd",
    "bl.ink",
    "v.gd",
    "cli.re",
    "shrtco.de",
    "t.ly",
    "lnkd.in",
    "s.id",
    "goo.gl"
  ];

  /**
   * Brand names frequently copied in look-alike phishing URLs.
   */
  var BRAND_TARGETS = [
    "sbi",
    "onlinesbi",
    "hdfc",
    "hdfcbank",
    "icici",
    "icicibank",
    "axis",
    "axisbank",
    "kotak",
    "pnb",
    "canara",
    "paytm",
    "phonepe",
    "googlepay",
    "gpay",
    "bhim",
    "npci",
    "uidai",
    "aadhaar",
    "aadhar",
    "incometax",
    "parivahan",
    "echallan",
    "rbi",
    "indiapost",
    "epfo",
    "irctc",
    "cybercrime",
    "amazon",
    "flipkart",
    "whatsapp",
    "google",
    "microsoft",
    "apple",
    "netflix",
    "fedex",
    "dhl",
    "bluedart",
    "delhivery",
    "airtel",
    "jio"
  ];

  /**
   * Link-based detection rule metadata (the matching logic lives in analyzer.js).
   */
  var LINK_RULES = {
    lookalike_domain: {
      id: "lookalike_domain",
      title: "Look-Alike or Impersonated Brand Domain",
      category: "Suspicious Link",
      weight: 35,
      whyItMatters:
        "Scammers register domains that look almost like a real bank, courier, or government site (such as sbi-kyc-verify.xyz) to steal logins.",
      whatToDoNext:
        "Do not open the link. Always type the official website address manually or use the official mobile app."
    },
    ip_address_domain: {
      id: "ip_address_domain",
      title: "Raw IP Address Used Instead of Domain Name",
      category: "Suspicious Link",
      weight: 35,
      whyItMatters:
        "Legitimate banks and government portals use registered domain names, not raw numeric IP addresses like http://45.88.12.9/login.",
      whatToDoNext:
        "Never enter passwords, bank details, or personal information on an IP-based link."
    },
    many_subdomains: {
      id: "many_subdomains",
      title: "Excessive Subdomains Hiding True Website",
      category: "Suspicious Link",
      weight: 18,
      whyItMatters:
        "Links with many dots before the real domain (like login.kyc.verify.uidai.fake-portal.com) trick users into noticing the fake brand word instead of the real root domain.",
      whatToDoNext:
        "Look closely at the very last part before the first single '/'—that is the actual domain owning the website."
    },
    url_shortener: {
      id: "url_shortener",
      title: "Shortened Link Hiding Real Destination",
      category: "Suspicious Link",
      weight: 20,
      whyItMatters:
        "URL shorteners like bit.ly or tinyurl.com hide where the link actually leads, making it easy to disguise phishing or malware pages.",
      whatToDoNext:
        "Avoid clicking shortened links in unexpected SMS, WhatsApp, or email messages about banks, refunds, or deliveries."
    },
    at_in_url: {
      id: "at_in_url",
      title: "Deceptive '@' Symbol in Link Address",
      category: "Suspicious Link",
      weight: 35,
      whyItMatters:
        "In a web address like https://hdfcbank.com@evil-site.top, browsers ignore everything before '@' and send you to the domain after '@'.",
      whatToDoNext:
        "Treat any link containing '@' as a strong phishing warning sign and never open it."
    },
    punycode_unusual_chars: {
      id: "punycode_unusual_chars",
      title: "Punycode ('xn--') or Unusual Characters in Link",
      category: "Suspicious Link",
      weight: 35,
      whyItMatters:
        "Punycode ('xn--') or look-alike Unicode letters let attackers make a fake website name look visually identical to a trusted brand.",
      whatToDoNext:
        "Do not trust or open links containing 'xn--' or strange encoded/non-English characters in the web address."
    },
    no_https: {
      id: "no_https",
      title: "Unencrypted 'http://' Link (No HTTPS)",
      category: "Suspicious Link",
      weight: 15,
      whyItMatters:
        "Links starting with 'http://' instead of 'https://' are unencrypted. Any real bank, payment, or login page uses HTTPS.",
      whatToDoNext:
        "Never enter passwords, OTPs, or payment details on a non-HTTPS website."
    },
    apk_download_link: {
      id: "apk_download_link",
      title: "Direct '.apk' Android App Download Link",
      category: "Suspicious Link",
      weight: 40,
      whyItMatters:
        "Direct .apk links bypass Google Play security checks and are widely used to spread banking trojans and fake challan/wedding-card malware.",
      whatToDoNext:
        "Do not download or install .apk files from links. Only install apps from official app stores like Google Play or Apple App Store."
    }
  };

  /**
   * Dangerous combination rules: award extra points when two high-risk
   * scam tactics appear together in the same message.
   */
  var COMBO_RULES = [
    {
      id: "combo_threat_money",
      title: "Dangerous Combination: Threat + Money Request",
      category: "Dangerous Combination",
      weight: 20,
      requiresAll: ["threats", "money_request"],
      whyItMatters:
        "Combining fear of legal action or account freezing with a demand for money is a hallmark of extortion and digital arrest scams.",
      whatToDoNext:
        "Do not pay anything under pressure. End communication and verify independently through official numbers."
    },
    {
      id: "combo_digital_arrest_pressure",
      title: "Dangerous Combination: Digital Arrest + Pressure / Demand",
      category: "Dangerous Combination",
      weight: 20,
      requiresAll: ["digital_arrest"],
      requiresAny: ["threats", "money_request", "urgency"],
      whyItMatters:
        "Claiming to be police, CBI, or customs while using urgent threats or money demands is a classic Indian digital arrest scam pattern.",
      whatToDoNext:
        "Hang up immediately, preserve screenshots, and report the incident by calling 1930 or visiting cybercrime.gov.in."
    },
    {
      id: "combo_credential_trap",
      title: "Dangerous Combination: Credential Request + Urgency or Suspicious Link",
      category: "Dangerous Combination",
      weight: 20,
      requiresAll: ["credential_request"],
      requiresAny: [
        "urgency",
        "lookalike_domain",
        "ip_address_domain",
        "url_shortener",
        "at_in_url",
        "punycode_unusual_chars",
        "no_https"
      ],
      whyItMatters:
        "Asking for an OTP, PIN, or password alongside urgent wording or a suspicious link strongly indicates an active credential theft attempt.",
      whatToDoNext:
        "Do not open the link or enter any code. If you already shared an OTP or password, call your bank immediately."
    },
    {
      id: "combo_apk_remote_trap",
      title: "Dangerous Combination: App / APK Trap + Bait, Urgency, or Risky Link",
      category: "Dangerous Combination",
      weight: 20,
      requiresAnyPrimary: ["apk_remote_app", "apk_download_link"],
      requiresAny: [
        "urgency",
        "threats",
        "prize_refund_bait",
        "credential_request",
        "url_shortener",
        "no_https",
        "lookalike_domain",
        "ip_address_domain"
      ],
      whyItMatters:
        "Luring someone to install an APK or remote-access app using urgency, prizes, or disguised links can give scammers full phone access.",
      whatToDoNext:
        "Do not install the app. If already installed, turn off mobile data/Wi-Fi, uninstall the app, and call your bank and 1930."
    },
    {
      id: "combo_bait_action",
      title: "Dangerous Combination: Prize / Refund Bait + Payment or Risky Link",
      category: "Dangerous Combination",
      weight: 15,
      requiresAll: ["prize_refund_bait"],
      requiresAny: [
        "money_request",
        "lookalike_domain",
        "ip_address_domain",
        "url_shortener",
        "at_in_url",
        "punycode_unusual_chars",
        "no_https",
        "apk_download_link"
      ],
      whyItMatters:
        "Combining a too-good-to-be-true prize or refund with a fee or suspicious link is a common advance-fee and phishing scam.",
      whatToDoNext:
        "Do not pay processing fees or click reward links. Check real refunds only on official apps or portals."
    }
  ];

  CyberGuard.RULES = {
    SCORE_THRESHOLDS: SCORE_THRESHOLDS,
    SAFE_WARNING_PHRASES: SAFE_WARNING_PHRASES,
    TEXT_RULES: TEXT_RULES,
    OFFICIAL_DOMAINS: OFFICIAL_DOMAINS,
    OFFICIAL_PUBLIC_SUFFIXES: OFFICIAL_PUBLIC_SUFFIXES,
    TWO_PART_TLDS: TWO_PART_TLDS,
    SHORTENER_DOMAINS: SHORTENER_DOMAINS,
    BRAND_TARGETS: BRAND_TARGETS,
    LINK_RULES: LINK_RULES,
    COMBO_RULES: COMBO_RULES
  };

  global.CyberGuard = CyberGuard;
})(window);
