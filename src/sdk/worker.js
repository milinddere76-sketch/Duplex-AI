import { WebWorkerMLCEngineHandler } from "@mlc-ai/web-llm";

/**
 * Duplex AI SDK - Portable Worker
 * Can be dropped into any project to add Local AI.
 */

let handler;

try {
  handler = new WebWorkerMLCEngineHandler();
} catch (error) {
  console.error("Duplex SDK Worker: Initialization failed.", error);
}

onmessage = (msg) => {
  handler.onmessage(msg);
};
