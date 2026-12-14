/**
 * ============================================================================
 * CyberGuard India - Analysis & Risk Scoring Engine (analyzer.js)
 * ============================================================================
 * Runs 100% locally in the browser on plain text strings.
 * Security guarantees:
 *   - Never opens, loads, or fetches any submitted URL.
 *   - Never stores or sends user input anywhere.
 *   - Reads rule definitions from window.CyberGuard.RULES.
 */

(function (global) {
  "use strict";

  var CyberGuard = global.CyberGuard || {};

  /**
   * Escapes special regular expression characters in a literal phrase.
   */
  function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  /**
   * Checks whether a phrase appears in a lowercase clause using clean
   * word/token boundaries so short words like "trai" do not match inside
   * normal words like "train" or "training".
   */
  function matchPhraseInClause(clauseText, phrase) {
    var lowerPhrase = phrase.toLowerCase();
    var escaped = escapeRegex(lowerPhrase);
    var startBoundary = /^[a-z0-9]/i.test(lowerPhrase) ? "(?:^|[^a-z0-9])" : "";
    var endBoundary = /[a-z0-9]$/i.test(lowerPhrase) ? "(?=$|[^a-z0-9])" : "";
    var regex = new RegExp(startBoundary + escaped + endBoundary, "i");
    return regex.test(clauseText);
  }

  /**
   * Splits input text into sentences/clauses while keeping dots inside URLs
   * and IP addresses intact (splits on period only before whitespace/end).
   */
  function splitIntoSentences(text) {
    return text
      .split(/(?:\.(?=\s|$)|[!?;\r\n])+/)
      .map(function (part) {
        return part.trim();
      })
      .filter(function (part) {
        return part.length > 0;
      });
  }

  /**
   * Returns true if a sentence is clearly a protective warning such as
   * "Never share your OTP with anyone" or "Bank never asks for PIN".
   */
  function isSafeWarningSentence(sentence, safePhrases) {
    var lower = sentence.toLowerCase();
    for (var i = 0; i < safePhrases.length; i++) {
      if (matchPhraseInClause(lower, safePhrases[i])) {
        return true;
      }
    }
    return false;
  }

  /**
   * Removes trailing punctuation often attached when a link is pasted
   * inside a sentence, e.g., "Visit https://example.com." or "(http://bit.ly/x)".
   */
  function cleanExtractedUrl(rawToken) {
    return rawToken.replace(/[.,;:!?)\]>'"]+$/, "");
  }

  /**
   * Extracts URL-like strings from text purely by string scanning (no network calls).
   * Distinguishes email addresses (user@domain.com) from URLs with '@'
   * (https://bank.com@evil.top).
   */
  function extractLinks(text) {
    var found = [];
    var seen = {};

    function addCandidate(candidate) {
      var cleaned = cleanExtractedUrl(candidate);
      if (!cleaned) {
        return;
      }
      var key = cleaned.toLowerCase();
      if (!seen[key]) {
        seen[key] = true;
        found.push(cleaned);
      }
    }

    // 1. Match explicit scheme URLs (http://, https://, hxxp://, hxxps://, ftp://)
    var schemeRegex = /(?:https?|hxxps?|ftp):\/\/[^\s<>"'`]+/gi;
    var schemeMatches = text.match(schemeRegex) || [];
    for (var i = 0; i < schemeMatches.length; i++) {
      addCandidate(schemeMatches[i]);
    }

    // Remove matched scheme spans from a working copy so bare-domain matching
    // does not re-extract fragments of an already matched URL.
    var textWithoutSchemes = text.replace(schemeRegex, " ");

    // 2. Match bare URLs (www.example.com/..., bit.ly/abc, 45.88.12.9/login, cybercrime.gov.in)
    // Skip matches immediately preceded by '@' (those are email domain parts).
    var bareTokenRegex = /(?:^|[\s(\["'])((?:www\.[^\s<>"'`]+)|(?:\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\/[^\s<>"'`]*)|(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}(?::\d+)?(?:\/[^\s<>"'`]*)?))/gi;

    // Ignore plain local filenames like "challan.apk" or "invoice.pdf" when
    // there is no scheme and no "/" path.
    var nonWebFileExtensions = [
      ".apk",
      ".pdf",
      ".doc",
      ".docx",
      ".jpg",
      ".jpeg",
      ".png",
      ".zip",
      ".exe"
    ];

    var match;
    while ((match = bareTokenRegex.exec(textWithoutSchemes)) !== null) {
      var token = cleanExtractedUrl(match[1]);
      var lowerToken = token.toLowerCase();

      // Skip if token looks like a local filename rather than a web address
      var hasPathSlash = lowerToken.indexOf("/") !== -1;
      var isPlainFile = false;
      if (!hasPathSlash) {
        for (var extIdx = 0; extIdx < nonWebFileExtensions.length; extIdx++) {
          var ext = nonWebFileExtensions[extIdx];
          if (
            lowerToken.length > ext.length &&
            lowerToken.slice(-ext.length) === ext
          ) {
            isPlainFile = true;
            break;
          }
        }
      }

      if (!isPlainFile) {
        addCandidate(token);
      }
    }

    // 3. Catch scheme-less '@' deception URLs that include a path slash,
    // e.g. "sbi.co.in@evil.com/login"
    var atPathRegex = /(?:^|[\s(\["'])([a-z0-9.-]+@[a-z0-9.-]+\.[a-z]{2,}\/[^\s<>"'`]*)/gi;
    while ((match = atPathRegex.exec(textWithoutSchemes)) !== null) {
      addCandidate(match[1]);
    }

    return found;
  }

  /**
   * Parses a URL string into scheme, userinfo (before '@'), host, and path+query
   * without calling any browser networking or external helpers.
   */
  function parseUrlString(rawUrl) {
    var trimmed = rawUrl.trim();
    var scheme = "";
    var remainder = trimmed;

    var schemeSplit = trimmed.match(/^([a-z][a-z0-9+.-]*):\/\/(.*)$/i);
    if (schemeSplit) {
      scheme = schemeSplit[1].toLowerCase();
      remainder = schemeSplit[2];
    }

    var slashIndex = remainder.indexOf("/");
    var queryIndex = remainder.indexOf("?");
    var hashIndex = remainder.indexOf("#");

    // Authority stops at the earliest '/', '?', or '#'
    var authorityEnd = remainder.length;
    if (slashIndex !== -1 && slashIndex < authorityEnd) {
      authorityEnd = slashIndex;
    }
    if (queryIndex !== -1 && queryIndex < authorityEnd) {
      authorityEnd = queryIndex;
    }
    if (hashIndex !== -1 && hashIndex < authorityEnd) {
      authorityEnd = hashIndex;
    }

    var authority = remainder.slice(0, authorityEnd);
    var pathAndQuery = remainder.slice(authorityEnd);

    var userinfo = "";
    var hostPort = authority;
    var atIndex = authority.lastIndexOf("@");
    if (atIndex !== -1) {
      userinfo = authority.slice(0, atIndex);
      hostPort = authority.slice(atIndex + 1);
    }

    // Handle bracketed IPv6 or strip :port from host
    var host = hostPort;
    if (hostPort.charAt(0) === "[") {
      var closeBracket = hostPort.indexOf("]");
      if (closeBracket !== -1) {
        host = hostPort.slice(0, closeBracket + 1);
      }
    } else {
      var colonIndex = hostPort.indexOf(":");
      if (colonIndex !== -1) {
        host = hostPort.slice(0, colonIndex);
      }
    }

    host = host.toLowerCase().replace(/\.$/, "");

    return {
      raw: rawUrl,
      scheme: scheme,
      userinfo: userinfo.toLowerCase(),
      hasAtInAuthority: atIndex !== -1,
      host: host,
      pathAndQuery: pathAndQuery.toLowerCase()
    };
  }

  /**
   * Checks if host is an IPv4 address (e.g., 45.88.12.9) or bracketed IPv6.
   */
  function isIpAddress(host) {
    if (/^\[[0-9a-f:]+\]$/i.test(host)) {
      return true;
    }
    var ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (!ipv4Match) {
      return false;
    }
    for (var i = 1; i <= 4; i++) {
      var octet = Number(ipv4Match[i]);
      if (octet < 0 || octet > 255) {
        return false;
      }
    }
    return true;
  }

  /**
   * Checks if the hostname belongs to a verified official domain allowlist
   * or an official Indian government/academic public suffix.
   */
  function isOfficialHost(host, rules) {
    if (!host) {
      return false;
    }
    for (var i = 0; i < rules.OFFICIAL_DOMAINS.length; i++) {
      var official = rules.OFFICIAL_DOMAINS[i];
      if (host === official || host.slice(-(official.length + 1)) === "." + official) {
        return true;
      }
    }
    for (var j = 0; j < rules.OFFICIAL_PUBLIC_SUFFIXES.length; j++) {
      var suffix = rules.OFFICIAL_PUBLIC_SUFFIXES[j];
      if (host.length > suffix.length && host.slice(-suffix.length) === suffix) {
        return true;
      }
    }
    return false;
  }

  /**
   * Computes simple Levenshtein edit distance between two strings
   * so we can detect 1-2 character typosquatting on brand names.
   */
  function editDistance(a, b) {
    var m = a.length;
    var n = b.length;
    var dp = [];
    var i;
    var j;

    for (i = 0; i <= m; i++) {
      dp[i] = [i];
    }
    for (j = 0; j <= n; j++) {
      dp[0][j] = j;
    }
    for (i = 1; i <= m; i++) {
      for (j = 1; j <= n; j++) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
      }
    }
    return dp[m][n];
  }

  /**
   * Replaces common look-alike digits/letters (0->o, 1->i/l, 3->e, rn->m, etc.)
   * to catch disguised brand names like "sb1", "amaz0n", or "arnazon".
   */
  function normalizeLookalikeVariants(token) {
    var base = token
      .toLowerCase()
      .replace(/0/g, "o")
      .replace(/3/g, "e")
      .replace(/4/g, "a")
      .replace(/5/g, "s")
      .replace(/7/g, "t")
      .replace(/\$/g, "s")
      .replace(/rn/g, "m")
      .replace(/vv/g, "w");

    return [base.replace(/1/g, "i"), base.replace(/1/g, "l")];
  }

  /**
   * Checks if a non-official host (or fake userinfo before '@') imitates a known brand.
   */
  function detectLookalike(parsed, rules) {
    var host = parsed.host;
    if (!host || isIpAddress(host)) {
      return false;
    }

    // If '@' deception hides a brand in the fake userinfo before '@', flag it
    if (parsed.hasAtInAuthority && parsed.userinfo && !isOfficialHost(host, rules)) {
      for (var u = 0; u < rules.BRAND_TARGETS.length; u++) {
        if (parsed.userinfo.indexOf(rules.BRAND_TARGETS[u]) !== -1) {
          return true;
        }
      }
    }

    if (isOfficialHost(host, rules)) {
      return false;
    }

    // Strip the final TLD (or two-part TLD) before inspecting domain labels
    var labels = host.split(".");
    var tldLabelCount = 1;
    if (labels.length >= 3) {
      var lastTwo = labels[labels.length - 2] + "." + labels[labels.length - 1];
      if (rules.TWO_PART_TLDS.indexOf(lastTwo) !== -1) {
        tldLabelCount = 2;
      }
    }

    var hostLabels = labels.slice(0, Math.max(1, labels.length - tldLabelCount));
    var tokens = [];
    for (var i = 0; i < hostLabels.length; i++) {
      tokens.push(hostLabels[i]);
      var parts = hostLabels[i].split(/[-_]+/);
      for (var p = 0; p < parts.length; p++) {
        if (parts[p]) {
          tokens.push(parts[p]);
        }
      }
    }

    for (var t = 0; t < tokens.length; t++) {
      var rawToken = tokens[t];
      var variants = normalizeLookalikeVariants(rawToken);

      for (var v = 0; v < variants.length; v++) {
        var variant = variants[v];

        for (var b = 0; b < rules.BRAND_TARGETS.length; b++) {
          var brand = rules.BRAND_TARGETS[b];

          // Exact match after normalization (catches "sbi", "sb1", "arnazon")
          if (variant === brand) {
            return true;
          }

          // Substring match for longer brand names (e.g., "verifyuidai", "myhdfcbank")
          if (brand.length >= 4 && variant.indexOf(brand) !== -1) {
            return true;
          }

          // Edit-distance typosquatting check (avoid false matches on 3-letter words)
          if (variant.length >= 4) {
            if (brand.length >= 4 && brand.length <= 6 && editDistance(variant, brand) === 1) {
              return true;
            }
            if (brand.length >= 7 && editDistance(variant, brand) <= 2) {
              return true;
            }
          }
        }
      }
    }

    return false;
  }

  /**
   * Counts subdomains beyond the main registrable domain, accounting for
   * two-part TLDs like .co.in and .ac.in.
   */
  function countSubdomains(host, rules) {
    if (!host || isIpAddress(host)) {
      return 0;
    }
    var labels = host.split(".").filter(function (label) {
      return label.length > 0;
    });
    if (labels.length <= 2) {
      return 0;
    }

    var lastTwo = labels[labels.length - 2] + "." + labels[labels.length - 1];
    var baseLabels = rules.TWO_PART_TLDS.indexOf(lastTwo) !== -1 ? 3 : 2;
    return Math.max(0, labels.length - baseLabels);
  }

  /**
   * Checks if host matches a known URL shortener domain.
   */
  function isShortenerHost(host, rules) {
    for (var i = 0; i < rules.SHORTENER_DOMAINS.length; i++) {
      var shortDomain = rules.SHORTENER_DOMAINS[i];
      if (host === shortDomain || host === "www." + shortDomain) {
        return true;
      }
    }
    return false;
  }

  /**
   * Checks for punycode ('xn--'), non-ASCII homoglyph characters,
   * defanged schemes ('hxxp'), or percent-encoded characters inside the host.
   */
  function hasPunycodeOrUnusualChars(parsed) {
    if (parsed.scheme === "hxxp" || parsed.scheme === "hxxps") {
      return true;
    }
    if (/(?:^|\.)xn--/i.test(parsed.host)) {
      return true;
    }
    if (/[^\x20-\x7E]/.test(parsed.raw)) {
      return true;
    }
    if (/%[0-9a-f]{2}/i.test(parsed.host)) {
      return true;
    }
    return false;
  }

  /**
   * Evaluates all text rules across clauses, honoring protective warning phrases
   * like "never share your OTP" for rules with respectSafeWarning: true.
   */
  function evaluateTextRules(rawText, rules) {
    var sentences = splitIntoSentences(rawText);
    var matchedMap = {};

    for (var r = 0; r < rules.TEXT_RULES.length; r++) {
      var rule = rules.TEXT_RULES[r];
      var ruleMatches = [];

      for (var s = 0; s < sentences.length; s++) {
        var sentence = sentences[s];

        if (rule.respectSafeWarning && isSafeWarningSentence(sentence, rules.SAFE_WARNING_PHRASES)) {
          continue;
        }

        // Check literal keyword/phrase matches
        for (var p = 0; p < rule.phrases.length; p++) {
          var phrase = rule.phrases[p];
          if (matchPhraseInClause(sentence, phrase)) {
            if (ruleMatches.indexOf(phrase) === -1) {
              ruleMatches.push(phrase);
            }
          }
        }

        // Check regex patterns (if defined on the rule)
        if (rule.patterns && rule.patterns.length > 0) {
          for (var pat = 0; pat < rule.patterns.length; pat++) {
            var patternMatch = sentence.match(rule.patterns[pat]);
            if (patternMatch && patternMatch[0]) {
              var snippet = patternMatch[0].trim();
              if (ruleMatches.indexOf(snippet) === -1) {
                ruleMatches.push(snippet);
              }
            }
          }
        }
      }

      if (ruleMatches.length > 0) {
        matchedMap[rule.id] = {
          id: rule.id,
          title: rule.title,
          category: rule.category,
          weight: rule.weight,
          matches: ruleMatches,
          whyItMatters: rule.whyItMatters,
          whatToDoNext: rule.whatToDoNext
        };
      }
    }

    return matchedMap;
  }

  /**
   * Evaluates all extracted URLs against the 8 link rules.
   */
  function evaluateLinkRules(extractedLinks, rules) {
    var matchedMap = {};

    function recordLinkMatch(ruleId, urlText) {
      var meta = rules.LINK_RULES[ruleId];
      if (!matchedMap[ruleId]) {
        matchedMap[ruleId] = {
          id: meta.id,
          title: meta.title,
          category: meta.category,
          weight: meta.weight,
          matches: [],
          whyItMatters: meta.whyItMatters,
          whatToDoNext: meta.whatToDoNext
        };
      }
      if (matchedMap[ruleId].matches.indexOf(urlText) === -1) {
        matchedMap[ruleId].matches.push(urlText);
      }
    }

    for (var i = 0; i < extractedLinks.length; i++) {
      var rawLink = extractedLinks[i];
      var parsed = parseUrlString(rawLink);

      if (detectLookalike(parsed, rules)) {
        recordLinkMatch("lookalike_domain", rawLink);
      }

      if (isIpAddress(parsed.host)) {
        recordLinkMatch("ip_address_domain", rawLink);
      }

      if (countSubdomains(parsed.host, rules) >= 3) {
        recordLinkMatch("many_subdomains", rawLink);
      }

      if (isShortenerHost(parsed.host, rules)) {
        recordLinkMatch("url_shortener", rawLink);
      }

      if (parsed.hasAtInAuthority) {
        recordLinkMatch("at_in_url", rawLink);
      }

      if (hasPunycodeOrUnusualChars(parsed)) {
        recordLinkMatch("punycode_unusual_chars", rawLink);
      }

      if (parsed.scheme === "http" || parsed.scheme === "hxxp") {
        recordLinkMatch("no_https", rawLink);
      }

      if (/\.apk(?:$|[?#&/])/i.test(parsed.pathAndQuery) || /\.apk$/i.test(rawLink)) {
        recordLinkMatch("apk_download_link", rawLink);
      }
    }

    return matchedMap;
  }

  /**
   * Checks whether any combination of matched rules warrants extra risk points.
   */
  function evaluateComboRules(matchedRuleIds, rules) {
    var combos = [];

    function hasId(id) {
      return Boolean(matchedRuleIds[id]);
    }

    for (var i = 0; i < rules.COMBO_RULES.length; i++) {
      var combo = rules.COMBO_RULES[i];
      var primaryOk = true;

      if (combo.requiresAll && combo.requiresAll.length > 0) {
        for (var a = 0; a < combo.requiresAll.length; a++) {
          if (!hasId(combo.requiresAll[a])) {
            primaryOk = false;
            break;
          }
        }
      }

      if (primaryOk && combo.requiresAnyPrimary && combo.requiresAnyPrimary.length > 0) {
        var foundPrimary = false;
        for (var p = 0; p < combo.requiresAnyPrimary.length; p++) {
          if (hasId(combo.requiresAnyPrimary[p])) {
            foundPrimary = true;
            break;
          }
        }
        primaryOk = foundPrimary;
      }

      var secondaryOk = true;
      if (primaryOk && combo.requiresAny && combo.requiresAny.length > 0) {
        secondaryOk = false;
        for (var s = 0; s < combo.requiresAny.length; s++) {
          if (hasId(combo.requiresAny[s])) {
            secondaryOk = true;
            break;
          }
        }
      }

      if (primaryOk && secondaryOk) {
        combos.push({
          id: combo.id,
          title: combo.title,
          category: combo.category,
          weight: combo.weight,
          matches: ["Multiple high-risk indicators appeared together"],
          whyItMatters: combo.whyItMatters,
          whatToDoNext: combo.whatToDoNext
        });
      }
    }

    return combos;
  }

  /**
   * Maps a numeric score (0-100) to Low / Medium / High risk levels.
   * Never uses the word "safe".
   */
  function classifyScore(score, thresholds) {
    if (score <= thresholds.LOW_MAX) {
      return {
        level: "Low",
        levelCode: "low",
        levelLabel: "Low Risk Indication",
        summaryText:
          "Few or no known scam warning signs matched our pattern list. Keep in mind this is only an automated indication—always verify independently."
      };
    }
    if (score <= thresholds.MEDIUM_MAX) {
      return {
        level: "Medium",
        levelCode: "medium",
        levelLabel: "Medium Risk Indication",
        summaryText:
          "Noticeable warning signs were detected. Do not click links, install apps, or pay until you verify through an official app, website, or trusted person."
      };
    }
    return {
      level: "High",
      levelCode: "high",
      levelLabel: "High Risk Indication",
      summaryText:
        "Strong scam or fraud indicators were detected. Do NOT share OTPs/PINs, transfer money, install apps, or open any link in this message."
    };
  }

  /**
   * Main analysis function used by ui.js and test.html.
   */
  function analyzeInput(rawInput) {
    var rules = CyberGuard.RULES;
    var trimmed = typeof rawInput === "string" ? rawInput.trim() : "";

    if (!trimmed) {
      return {
        isEmpty: true,
        score: 0,
        rawScore: 0,
        level: "Low",
        levelCode: "low",
        levelLabel: "No Input Provided",
        summaryText: "Paste a suspicious SMS, email, or link above to run an analysis.",
        disclaimer:
          "This score is only an automated indication based on known scam patterns. Never assume a message or link can be trusted without independent verification.",
        extractedLinks: [],
        findings: []
      };
    }

    var extractedLinks = extractLinks(trimmed);
    var textFindingsMap = evaluateTextRules(trimmed, rules);
    var linkFindingsMap = evaluateLinkRules(extractedLinks, rules);

    // Combine matched rule IDs for combo checking
    var allFindings = [];
    var matchedRuleIds = {};
    var key;

    for (key in textFindingsMap) {
      if (Object.prototype.hasOwnProperty.call(textFindingsMap, key)) {
        matchedRuleIds[key] = true;
        allFindings.push(textFindingsMap[key]);
      }
    }

    for (key in linkFindingsMap) {
      if (Object.prototype.hasOwnProperty.call(linkFindingsMap, key)) {
        matchedRuleIds[key] = true;
        allFindings.push(linkFindingsMap[key]);
      }
    }

    var comboFindings = evaluateComboRules(matchedRuleIds, rules);
    for (var c = 0; c < comboFindings.length; c++) {
      allFindings.push(comboFindings[c]);
    }

    // Sort highest-weight warning signs first
    allFindings.sort(function (a, b) {
      return b.weight - a.weight;
    });

    var rawScore = 0;
    for (var f = 0; f < allFindings.length; f++) {
      rawScore += allFindings[f].weight;
    }

    var finalScore = Math.min(rules.SCORE_THRESHOLDS.MAX_SCORE, rawScore);
    var classification = classifyScore(finalScore, rules.SCORE_THRESHOLDS);

    return {
      isEmpty: false,
      score: finalScore,
      rawScore: rawScore,
      level: classification.level,
      levelCode: classification.levelCode,
      levelLabel: classification.levelLabel,
      summaryText: classification.summaryText,
      disclaimer:
        "This score is only an automated indication based on known scam patterns. It cannot guarantee trustworthiness—scammers often invent new wording, so verify via official websites or apps.",
      extractedLinks: extractedLinks,
      findings: allFindings
    };
  }

  CyberGuard.analyzeInput = analyzeInput;
  CyberGuard._internals = {
    extractLinks: extractLinks,
    parseUrlString: parseUrlString,
    splitIntoSentences: splitIntoSentences,
    isOfficialHost: isOfficialHost,
    detectLookalike: detectLookalike,
    countSubdomains: countSubdomains
  };

  global.CyberGuard = CyberGuard;
})(window);
