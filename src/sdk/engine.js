import { CreateWebWorkerMLCEngine } from "@mlc-ai/web-llm";

/**
 * Duplex AI SDK - Portable Engine
 * Single-line entry point to adding Keyless Intelligence to any project.
 */

export class DuplexAI {
  constructor(modelId = "gemma-2b-it-q4f16_1-MLC") {
    this.modelId = modelId;
    this.engine = null;
    this.worker = null;
  }

  async init(onProgress) {
    if (this.engine) return this.engine;
    
    try {
      this.worker = new Worker(
        new URL("./worker.js", import.meta.url),
        { type: "module" }
      );

      this.engine = await CreateWebWorkerMLCEngine(
        this.worker,
        this.modelId,
        {
          initProgressCallback: (report) => {
            if (onProgress) onProgress(Math.round(report.progress * 100));
          }
        }
      );
      return this.engine;
    } catch (error) {
      console.error("Duplex SDK Init Error:", error);
      throw error;
    }
  }

  async chat(prompt) {
    if (!this.engine) throw new Error("Duplex AI not initialized. Call init() first.");
    
    const chunks = await this.engine.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      stream: false
    });
    
    return chunks.choices[0].message.content;
  }
}
