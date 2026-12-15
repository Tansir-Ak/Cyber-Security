/**
 * service-worker.js — Offline PWA cache controller for CyberGuard India.
 * Bump CACHE_VERSION whenever pages, styles, scripts, or /vendor files change.
 */

const CACHE_VERSION = "cyberguard-v2";

const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./learn.html",
  "./quiz.html",
  "./simulator.html",
  "./glossary.html",
  "./emergency.html",
  "./report.html",
  "./app-check.html",
  "./tips.html",
  "./how-it-works.html",
  "./evaluation.html",
  "./sources.html",
  "./awareness.html",
  "./help.html",
  "./test.html",
  "./manifest.json",
  "./css/style.css",
  "./css/animations.css",
  "./css/dark.css",
  "./css/print.css",
  "./js/data/rules.js",
  "./js/data/scamTypes.js",
  "./js/data/samples.js",
  "./js/data/quizData.js",
  "./js/data/simulatorData.js",
  "./js/data/glossary.js",
  "./js/data/caseStudies.js",
  "./js/data/sources.js",
  "./js/data/appChecklistData.js",
  "./js/data/testCases.js",
  "./js/data/i18n/en.js",
  "./js/data/i18n/kn.js",
  "./js/data/i18n/hi.js",
  "./js/core/analyzer.js",
  "./js/core/textRules.js",
  "./js/core/urlParser.js",
  "./js/core/scoring.js",
  "./js/core/scamType.js",
  "./js/core/highlighter.js",
  "./js/core/multiMessage.js",
  "./js/core/evaluator.js",
  "./js/features/progress.js",
  "./js/features/quiz.js",
  "./js/features/simulator.js",
  "./js/features/glossarySearch.js",
  "./js/features/learnHub.js",
  "./js/features/emergency.js",
  "./js/features/reportHelper.js",
  "./js/features/appChecklist.js",
  "./js/features/passwordDemo.js",
  "./js/features/awarenessMotion.js",
  "./js/features/share.js",
  "./js/features/ocr.js",
  "./js/ui/utils.js",
  "./js/ui/nav.js",
  "./js/ui/theme.js",
  "./js/ui/i18n.js",
  "./js/ui/render.js",
  "./js/ui/renderMulti.js",
  "./js/ui/reveal.js",
  "./js/ui/motion.js",
  "./js/pages/checkerEntry.js",
  "./js/pages/learnEntry.js",
  "./js/pages/quizEntry.js",
  "./js/pages/simulatorEntry.js",
  "./js/pages/glossaryEntry.js",
  "./js/pages/emergencyEntry.js",
  "./js/pages/reportEntry.js",
  "./js/pages/appCheckEntry.js",
  "./js/pages/tipsEntry.js",
  "./js/pages/awarenessEntry.js",
  "./js/pages/evalEntry.js",
  "./js/pages/sourcesEntry.js",
  "./js/pages/shellEntry.js",
  "./js/pages/testEntry.js",
  "./vendor/tesseract.esm.min.js",
  "./vendor/worker.min.js",
  "./vendor/lang/eng.traineddata.gz",
  "./vendor/core/tesseract-core-simd-lstm.wasm.js",
  "./vendor/core/tesseract-core-simd-lstm.wasm",
  "./vendor/core/tesseract-core-relaxedsimd-lstm.wasm.js",
  "./vendor/core/tesseract-core-relaxedsimd-lstm.wasm",
  "./vendor/core/tesseract-core-lstm.wasm.js",
  "./vendor/core/tesseract-core-lstm.wasm",
  "./vendor/core/tesseract-core-simd.wasm.js",
  "./vendor/core/tesseract-core-simd.wasm",
  "./vendor/core/tesseract-core-relaxedsimd.wasm.js",
  "./vendor/core/tesseract-core-relaxedsimd.wasm",
  "./vendor/core/tesseract-core.wasm.js",
  "./vendor/core/tesseract-core.wasm"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((networkResp) => {
        if (networkResp && networkResp.ok) {
          const clone = networkResp.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, clone));
        }
        return networkResp;
      });
    })
  );
});
