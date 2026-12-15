/**
 * js/features/ocr.js — FEATURE LOGIC.
 * Lazily imports local /vendor/tesseract.esm.min.js ONLY when Screenshot mode
 * reads an image. Runs 100% locally in the browser with local worker/core/lang files.
 */

let workerModulePromise = null;

function resolveVendorUrl(relativeFromOcr) {
  return new URL(relativeFromOcr, import.meta.url).href;
}

async function getTesseractApi() {
  if (!workerModulePromise) {
    workerModulePromise = import("../../vendor/tesseract.esm.min.js").then(
      (mod) => mod.default || mod
    );
  }
  return workerModulePromise;
}

/**
 * Extracts text from a local File/Blob image using offline /vendor Tesseract assets.
 */
export async function extractTextFromImage(file, onProgress) {
  if (!file) {
    throw new Error("Please select a screenshot image first.");
  }
  if (file.type && !file.type.startsWith("image/")) {
    throw new Error("That file does not look like an image (PNG, JPG, or WebP).");
  }

  const Tesseract = await getTesseractApi();
  if (!Tesseract || typeof Tesseract.createWorker !== "function") {
    throw new Error("Offline text reader failed to initialize.");
  }

  const worker = await Tesseract.createWorker("eng", 1, {
    workerPath: resolveVendorUrl("../../vendor/worker.min.js"),
    corePath: resolveVendorUrl("../../vendor/core"),
    langPath: resolveVendorUrl("../../vendor/lang"),
    workerBlobURL: false,
    gzip: true,
    logger: (info) => {
      if (typeof onProgress === "function" && info) {
        const pct = typeof info.progress === "number" ? info.progress : 0;
        onProgress(pct, info.status || "Reading screenshot");
      }
    }
  });

  try {
    const result = await worker.recognize(file);
    const text = result && result.data && typeof result.data.text === "string"
      ? result.data.text.trim()
      : "";
    return text;
  } finally {
    await worker.terminate();
  }
}
