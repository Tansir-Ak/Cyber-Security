/**
 * js/data/appChecklistData.js — DATA LAYER ONLY (no logic).
 * Holds educational guidance items for checking app safety by source,
 * permissions, and publisher/reviews on app-check.html.
 */

export const APP_CHECK_GROUPS = [
  {
    id: "source",
    title: "1. Where did the app come from?",
    options: [
      {
        id: "src_official",
        label: "Official Google Play Store or Apple App Store directly searched by name",
        riskPoints: 0,
        reason: "Official app stores run automated malware screening before listing apps."
      },
      {
        id: "src_link_store",
        label: "An ad or link on SMS/WhatsApp claiming to open a store page",
        riskPoints: 25,
        reason: "Fraud ads and chat links sometimes point to clone apps with similar logos."
      },
      {
        id: "src_apk",
        label: "Downloaded as an .apk file or 'Install unknown apps' link in WhatsApp/Telegram/browser",
        riskPoints: 60,
        reason: "Malicious .apk files bypass store checks and are the top way Android scam apps spread."
      }
    ]
  },
  {
    id: "permissions",
    title: "2. What permissions or access is it asking for?",
    options: [
      {
        id: "perm_minimal",
        label: "Only basic features it clearly needs (no SMS, Call Log, or Accessibility access)",
        riskPoints: 0,
        reason: "Safe utilities usually ask only for permissions tied directly to their main feature."
      },
      {
        id: "perm_sms_contacts",
        label: "Asks to read SMS messages, Call Logs, or Contacts without a real reason (e.g. a wallpaper/loan/PDF app)",
        riskPoints: 40,
        reason: "Reading SMS allows harmful apps to steal OTPs and abuse your contact list for harassment."
      },
      {
        id: "perm_screen_acc",
        label: "Asks for Accessibility Service, Device Admin, or screen-sharing code (like AnyDesk/TeamViewer)",
        riskPoints: 60,
        reason: "Full screen or Accessibility control lets fraudsters read banking apps and tap approve on transfers."
      }
    ]
  },
  {
    id: "reviews",
    title: "3. Who published it and what do reviews show?",
    options: [
      {
        id: "rev_verified",
        label: "Known bank/official publisher, consistent website, and real mixed user reviews",
        riskPoints: 0,
        reason: "Established publishers with long update histories and verified websites are easier to validate."
      },
      {
        id: "rev_unclear",
        label: "Generic developer email (like free Gmail), recent upload date, or spelling mistakes",
        riskPoints: 25,
        reason: "Clone apps often use personal free emails and rush poorly spelled store descriptions."
      },
      {
        id: "rev_urgent",
        label: "A stranger on a phone call or job chat is pushing you to install it right now",
        riskPoints: 45,
        reason: "Scammers rush targets into installing helper apps before they check reviews."
      }
    ]
  }
];
