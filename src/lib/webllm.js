import { CreateWebWorkerMLCEngine } from "@mlc-ai/web-llm";

/**
 * Duplex AI WebGPU Bridge
 * Manages the connection to the worker and model loading lifecycle.
 */

const MODEL_ID = "gemma-2b-it-q4f16_1-MLC"; // Efficient model for browser usage

export async function createLocalEngine(onProgressUpdate) {
  try {
    // In Vite, we reference the worker file
    const worker = new Worker(
      new URL("./webWorker.js", import.meta.url),
      { type: "module" }
    );

    const engine = await CreateWebWorkerMLCEngine(
      worker,
      MODEL_ID,
      {
        initProgressCallback: (report) => {
          if (onProgressUpdate) {
            onProgressUpdate(report.progress * 100);
          }
          console.log("Duplex AI Engine Progress:", report.text);
        }
      }
    );

    return engine;
  } catch (error) {
    console.error("Failed to initialize Duplex Local Engine:", error);
    throw error;
  }
}
