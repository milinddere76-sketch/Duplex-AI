import { WebWorkerMLCEngineHandler } from "@mlc-ai/web-llm";

/**
 * Duplex AI WebGPU Worker
 * Handles heavy AI inference in a background thread to keep UI smooth.
 */

let handler;

try {
  handler = new WebWorkerMLCEngineHandler();
  console.log("Duplex AI Worker: Handler initialized.");
} catch (error) {
  console.error("Duplex AI Worker: Initialization failed.", error);
}

onmessage = (msg) => {
  handler.onmessage(msg);
};
