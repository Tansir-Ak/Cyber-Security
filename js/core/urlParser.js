/**
 * js/core/urlParser.js — CORE LOGIC LAYER.
 * Extracts URLs purely as strings (zero network calls), splits them into
 * subdomain/domain/path parts, builds lookup Sets once at startup, and runs
 * the 8 link checks defined in js/data/rules.js.
 */

import {
  OFFICIAL_DOMAINS,
  OFFICIAL_PUBLIC_SUFFIXES,
  TWO_PART_TLDS,
  SHORTENER_DOMAINS,
  BRAND_TARGETS,
  LINK_RULES
} from "../data/rules.js";

// Build fast Set lookups once when module loads
const OFFICIAL_DOMAIN_SET = new Set(OFFICIAL_DOMAINS);
const TWO_PART_TLD_SET = new Set(TWO_PART_TLDS);
const SHORTENER_SET = new Set(SHORTENER_DOMAINS);

// Compile URL extraction and check regexes once at startup
const SCHEME_REGEX = /(?:https?|hxxps?|ftp):\/\/[^\s<>"'`]+/gi;
const BARE_TOKEN_REGEX =
  /(?:^|[\s(\["'])((?:www\.[^\s<>"'`]+)|(?:\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\/[^\s<>"'`]*)|(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}(?::\d+)?(?:\/[^\s<>"'`]*)?))/gi;
const AT_PATH_REGEX =
  /(?:^|[\s(\["'])([a-z0-9.-]+@[a-z0-9.-]+\.[a-z]{2,}\/[^\s<>"'`]*)/gi;
const TRAILING_PUNCT_REGEX = /[.,;:!?)\]>'"]+$/;
const IPV6_REGEX = /^\[[0-9a-f:]+\]$/i;
const IPV4_REGEX = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
const PUNYCODE_REGEX = /(?:^|\.)xn--/i;
const NON_ASCII_REGEX = /[^\x20-\x7E]/;
const PCT_HOST_REGEX = /%[0-9a-f]{2}/i;
const APK_PATH_REGEX = /\.apk(?:$|[?#&/])/i;
const APK_TAIL_REGEX = /\.apk$/i;

const NON_WEB_FILE_EXTENSIONS = [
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

function cleanExtractedUrl(rawToken) {
  return rawToken.replace(TRAILING_PUNCT_REGEX, "");
}

/**
 * Extracts unique URL-like strings from text without opening or fetching them.
 */
export function extractLinks(text) {
  const found = [];
  const seen = new Set();

  function addCandidate(candidate) {
    const cleaned = cleanExtractedUrl(candidate);
    if (!cleaned) return;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      found.push(cleaned);
    }
  }

  SCHEME_REGEX.lastIndex = 0;
  const schemeMatches = text.match(SCHEME_REGEX) || [];
  for (let i = 0; i < schemeMatches.length; i++) {
    addCandidate(schemeMatches[i]);
  }

  SCHEME_REGEX.lastIndex = 0;
  const textWithoutSchemes = text.replace(SCHEME_REGEX, " ");

  BARE_TOKEN_REGEX.lastIndex = 0;
  let match;
  while ((match = BARE_TOKEN_REGEX.exec(textWithoutSchemes)) !== null) {
    const token = cleanExtractedUrl(match[1]);
    const lowerToken = token.toLowerCase();
    const hasPathSlash = lowerToken.indexOf("/") !== -1;

    let isPlainFile = false;
    if (!hasPathSlash) {
      for (let extIdx = 0; extIdx < NON_WEB_FILE_EXTENSIONS.length; extIdx++) {
        const ext = NON_WEB_FILE_EXTENSIONS[extIdx];
        if (lowerToken.length > ext.length && lowerToken.slice(-ext.length) === ext) {
          isPlainFile = true;
          break;
        }
      }
    }

    if (!isPlainFile) {
      addCandidate(token);
    }
  }

  AT_PATH_REGEX.lastIndex = 0;
  while ((match = AT_PATH_REGEX.exec(textWithoutSchemes)) !== null) {
    addCandidate(match[1]);
  }

  return found;
}

/**
 * Splits a host into subdomain and registrable domain parts.
 */
function splitHostParts(host) {
  if (!host || isIpAddress(host)) {
    return { subdomain: "", domain: host || "" };
  }
  const labels = host.split(".").filter((label) => label.length > 0);
  if (labels.length <= 2) {
    return { subdomain: "", domain: labels.join(".") };
  }
  const lastTwo = labels[labels.length - 2] + "." + labels[labels.length - 1];
  const baseLabels = TWO_PART_TLD_SET.has(lastTwo) ? 3 : 2;
  const splitIndex = Math.max(0, labels.length - baseLabels);
  return {
    subdomain: labels.slice(0, splitIndex).join("."),
    domain: labels.slice(splitIndex).join(".")
  };
}

/**
 * Parses a URL string into scheme, userinfo, host, subdomain, domain, path, and flags.
 */
export function parseUrlString(rawUrl) {
  const trimmed = rawUrl.trim();
  let scheme = "";
  let remainder = trimmed;

  const schemeSplit = trimmed.match(/^([a-z][a-z0-9+.-]*):\/\/(.*)$/i);
  if (schemeSplit) {
    scheme = schemeSplit[1].toLowerCase();
    remainder = schemeSplit[2];
  }

  const slashIndex = remainder.indexOf("/");
  const queryIndex = remainder.indexOf("?");
  const hashIndex = remainder.indexOf("#");

  let authorityEnd = remainder.length;
  if (slashIndex !== -1 && slashIndex < authorityEnd) authorityEnd = slashIndex;
  if (queryIndex !== -1 && queryIndex < authorityEnd) authorityEnd = queryIndex;
  if (hashIndex !== -1 && hashIndex < authorityEnd) authorityEnd = hashIndex;

  const authority = remainder.slice(0, authorityEnd);
  const pathAndQuery = remainder.slice(authorityEnd);

  let userinfo = "";
  let hostPort = authority;
  const atIndex = authority.lastIndexOf("@");
  if (atIndex !== -1) {
    userinfo = authority.slice(0, atIndex);
    hostPort = authority.slice(atIndex + 1);
  }

  let host = hostPort;
  if (hostPort.charAt(0) === "[") {
    const closeBracket = hostPort.indexOf("]");
    if (closeBracket !== -1) {
      host = hostPort.slice(0, closeBracket + 1);
    }
  } else {
    const colonIndex = hostPort.indexOf(":");
    if (colonIndex !== -1) {
      host = hostPort.slice(0, colonIndex);
    }
  }

  host = host.toLowerCase().replace(/\.$/, "");
  const hostParts = splitHostParts(host);

  return {
    raw: rawUrl,
    scheme,
    userinfo: userinfo.toLowerCase(),
    hasAtInAuthority: atIndex !== -1,
    host,
    subdomain: hostParts.subdomain,
    domain: hostParts.domain,
    path: pathAndQuery || "/",
    pathAndQuery: pathAndQuery.toLowerCase(),
    flags: []
  };
}

export function isIpAddress(host) {
  if (IPV6_REGEX.test(host)) return true;
  const ipv4Match = host.match(IPV4_REGEX);
  if (!ipv4Match) return false;
  for (let i = 1; i <= 4; i++) {
    const octet = Number(ipv4Match[i]);
    if (octet < 0 || octet > 255) return false;
  }
  return true;
}

export function isOfficialHost(host) {
  if (!host) return false;
  if (OFFICIAL_DOMAIN_SET.has(host)) return true;

  const labels = host.split(".");
  for (let i = 1; i < labels.length; i++) {
    if (OFFICIAL_DOMAIN_SET.has(labels.slice(i).join("."))) {
      return true;
    }
  }

  for (let j = 0; j < OFFICIAL_PUBLIC_SUFFIXES.length; j++) {
    const suffix = OFFICIAL_PUBLIC_SUFFIXES[j];
    if (host.length > suffix.length && host.slice(-suffix.length) === suffix) {
      return true;
    }
  }
  return false;
}

function editDistance(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = [];

  for (let i = 0; i <= m; i++) dp[i] = [i];
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function normalizeLookalikeVariants(token) {
  const base = token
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

function getNonTldLabels(host) {
  const labels = host.split(".").filter((label) => label.length > 0);
  if (labels.length === 0) return [];
  let tldLabelCount = 1;
  if (labels.length >= 3) {
    const lastTwo = labels[labels.length - 2] + "." + labels[labels.length - 1];
    if (TWO_PART_TLD_SET.has(lastTwo)) {
      tldLabelCount = 2;
    }
  }
  return labels.slice(0, Math.max(1, labels.length - tldLabelCount));
}

function hasBrandLookalikeInLabels(hostLabels) {
  const tokens = [];
  for (let i = 0; i < hostLabels.length; i++) {
    tokens.push(hostLabels[i]);
    const parts = hostLabels[i].split(/[-_]+/);
    for (let p = 0; p < parts.length; p++) {
      if (parts[p]) tokens.push(parts[p]);
    }
  }

  for (let t = 0; t < tokens.length; t++) {
    const variants = normalizeLookalikeVariants(tokens[t]);
    for (let v = 0; v < variants.length; v++) {
      const variant = variants[v];
      for (let b = 0; b < BRAND_TARGETS.length; b++) {
        const brand = BRAND_TARGETS[b];
        if (variant === brand) return true;
        if (brand.length >= 4 && variant.indexOf(brand) !== -1) return true;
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

export function detectLookalike(parsed) {
  const host = parsed.host;
  if (!host || isIpAddress(host)) return false;

  if (parsed.hasAtInAuthority && parsed.userinfo && !isOfficialHost(host)) {
    for (let u = 0; u < BRAND_TARGETS.length; u++) {
      if (parsed.userinfo.indexOf(BRAND_TARGETS[u]) !== -1) {
        return true;
      }
    }
  }

  if (isOfficialHost(host)) return false;
  return hasBrandLookalikeInLabels(getNonTldLabels(host));
}

export function countSubdomains(host) {
  if (!host || isIpAddress(host)) return 0;
  const labels = host.split(".").filter((label) => label.length > 0);
  if (labels.length <= 2) return 0;

  const lastTwo = labels[labels.length - 2] + "." + labels[labels.length - 1];
  const baseLabels = TWO_PART_TLD_SET.has(lastTwo) ? 3 : 2;
  return Math.max(0, labels.length - baseLabels);
}

function isShortenerHost(host) {
  if (SHORTENER_SET.has(host)) return true;
  if (host.slice(0, 4) === "www." && SHORTENER_SET.has(host.slice(4))) {
    return true;
  }
  return false;
}

function hasPunycodeOrUnusualChars(parsed) {
  if (parsed.scheme === "hxxp" || parsed.scheme === "hxxps") return true;
  if (PUNYCODE_REGEX.test(parsed.host)) return true;
  if (NON_ASCII_REGEX.test(parsed.raw)) return true;
  if (PCT_HOST_REGEX.test(parsed.host)) return true;
  return false;
}

function hasUnusualHostEncoding(part) {
  if (!part) return false;
  return PUNYCODE_REGEX.test(part) || PCT_HOST_REGEX.test(part) || NON_ASCII_REGEX.test(part);
}

/**
 * Returns booleans marking which parsed URL parts triggered suspicion flags.
 */
export function getSuspiciousUrlParts(parsed) {
  const flagSet = new Set(parsed && parsed.flags ? parsed.flags : []);
  const schemeSuspicious =
    flagSet.has("no_https") || parsed.scheme === "hxxp" || parsed.scheme === "hxxps";
  const userinfoSuspicious = flagSet.has("at_in_url");

  let subdomainSuspicious = flagSet.has("many_subdomains");
  let domainSuspicious = flagSet.has("ip_address_domain") || flagSet.has("url_shortener");
  let pathSuspicious = flagSet.has("apk_download_link");

  if (flagSet.has("punycode_unusual_chars")) {
    if (hasUnusualHostEncoding(parsed.subdomain)) subdomainSuspicious = true;
    if (hasUnusualHostEncoding(parsed.domain)) domainSuspicious = true;
    if (NON_ASCII_REGEX.test(parsed.path || "")) pathSuspicious = true;
    if (!subdomainSuspicious && !domainSuspicious && !pathSuspicious && !schemeSuspicious) {
      domainSuspicious = true;
    }
  }

  if (flagSet.has("lookalike_domain")) {
    const subMatchesBrand =
      Boolean(parsed.subdomain) &&
      hasBrandLookalikeInLabels(parsed.subdomain.split(".").filter((l) => l.length > 0));
    const domainMatchesBrand =
      Boolean(parsed.domain) && hasBrandLookalikeInLabels(getNonTldLabels(parsed.domain));

    if (subMatchesBrand) subdomainSuspicious = true;
    if (domainMatchesBrand) domainSuspicious = true;
    if (!subMatchesBrand && !domainMatchesBrand && !userinfoSuspicious) {
      domainSuspicious = true;
    }
  }

  return {
    scheme: schemeSuspicious,
    userinfo: userinfoSuspicious,
    subdomain: subdomainSuspicious,
    domain: domainSuspicious,
    path: pathSuspicious
  };
}

/**
 * Evaluates extracted URLs against the 8 link rules and attaches breakdown metadata.
 */
export function evaluateLinkRules(extractedLinks) {
  const matchedMap = {};
  const parsedLinks = [];

  function recordLinkMatch(ruleId, urlText, parsedObj) {
    const meta = LINK_RULES[ruleId];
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
    if (parsedObj.flags.indexOf(ruleId) === -1) {
      parsedObj.flags.push(ruleId);
    }
  }

  for (let i = 0; i < extractedLinks.length; i++) {
    const rawLink = extractedLinks[i];
    const parsed = parseUrlString(rawLink);

    if (detectLookalike(parsed)) recordLinkMatch("lookalike_domain", rawLink, parsed);
    if (isIpAddress(parsed.host)) recordLinkMatch("ip_address_domain", rawLink, parsed);
    if (countSubdomains(parsed.host) >= 3) recordLinkMatch("many_subdomains", rawLink, parsed);
    if (isShortenerHost(parsed.host)) recordLinkMatch("url_shortener", rawLink, parsed);
    if (parsed.hasAtInAuthority) recordLinkMatch("at_in_url", rawLink, parsed);
    if (hasPunycodeOrUnusualChars(parsed)) recordLinkMatch("punycode_unusual_chars", rawLink, parsed);
    if (parsed.scheme === "http" || parsed.scheme === "hxxp") recordLinkMatch("no_https", rawLink, parsed);
    if (APK_PATH_REGEX.test(parsed.pathAndQuery) || APK_TAIL_REGEX.test(rawLink)) {
      recordLinkMatch("apk_download_link", rawLink, parsed);
    }

    parsed.suspiciousParts = getSuspiciousUrlParts(parsed);
    parsedLinks.push(parsed);
  }

  return { matchedMap, parsedLinks };
}
