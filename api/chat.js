/**
 * Duplex AI Gateway (Serverless)
 * Acts as a secure proxy to Google Gemini, hiding the Master API Key.
 */

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { prompt, engine, image } = req.body;
  const MASTER_KEY = process.env.VITE_GEMINI_API_KEY;

  if (!MASTER_KEY) {
    return res.status(500).json({ error: 'Internal Configuration Error: Master Key Missing.' });
  }

  const MODEL_MAP = {
    "Duplex Pro": "gemini-1.5-pro",
    "Duplex Flash": "gemini-1.5-flash",
    "Duplex Ultra": "gemini-1.5-pro"
  };

  const modelId = MODEL_MAP[engine] || "gemini-1.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${MASTER_KEY}`;

  const payload = {
    contents: [{
      parts: [{ text: prompt }]
    }]
  };

  if (image) {
    payload.contents[0].parts.push({
      inline_data: {
        mime_type: image.mimeType,
        data: image.data
      }
    });
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error.message);
    }

    res.status(200).json({ 
      text: data.candidates[0].content.parts[0].text 
    });
  } catch (error) {
    console.error("Duplex AI Proxy Error:", error);
    res.status(500).json({ error: error.message });
  }
}
