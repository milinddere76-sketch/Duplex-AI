/**
 * Duplex AI Silent Engine (Local Proxy Edition)
 * Calls the internal /api/chat serverless function to securely use the Master Key.
 */

async function runChat(prompt, apiKey = null, engine = "Duplex Flash", image = null) {
  // If the user HAS an API key provided in settings, we could theoretically use it directly.
  // But for the "SaaS/No-Key" requirement, we default to the internal proxy.
  
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, engine, image })
    });

    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error);
    }

    return data.text;
  } catch (error) {
    console.error("Duplex Engine Error:", error);
    throw error;
  }
}

export default runChat;

