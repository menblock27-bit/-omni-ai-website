import { GoogleGenAI } from "@google/genai";

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const MAX_BODY_BYTES = 5 * 1024 * 1024;
const MAX_IMAGES = 4;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    let body = req.body;
    if (typeof body === "string") {
      if (Buffer.byteLength(body, "utf8") > MAX_BODY_BYTES) {
        return res.status(413).json({ error: "Request too large. Please use smaller photos." });
      }
      body = JSON.parse(body);
    }
    body ||= {};
    const question = typeof body.question === "string" ? body.question.trim() : "";
    const systemInstruction = typeof body.systemInstruction === "string"
      ? body.systemInstruction.slice(0, 6000)
      : "Answer clearly and accurately.";
    const images = Array.isArray(body.images) ? body.images : [];

    if (!question && images.length === 0) {
      return res.status(400).json({ error: "Please enter a question or attach a photo." });
    }
    if (question.length > 12000) {
      return res.status(400).json({ error: "Question is too long. Please shorten it." });
    }
    if (images.length > MAX_IMAGES) {
      return res.status(400).json({ error: "Maximum 4 photos are allowed." });
    }
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ error: "Website owner: GEMINI_API_KEY is not configured in hosting settings yet." });
    }

    const parts = [{ text: `${systemInstruction}\n\nQUESTION:\n${question || "Please describe the attached photo(s)."}` }];
    for (const image of images) {
      if (!image || typeof image.data !== "string" || typeof image.mimeType !== "string") continue;
      if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(image.mimeType)) {
        return res.status(400).json({ error: "Please upload JPG, PNG, or WEBP photos." });
      }
      const approxBytes = Math.floor(image.data.length * 3 / 4);
      if (approxBytes > MAX_IMAGE_BYTES) {
        return res.status(413).json({ error: "Each photo must be under 2 MB. Please choose a smaller photo." });
      }
      parts.push({ inlineData: { mimeType: image.mimeType, data: image.data } });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const result = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: "user", parts }],
      config: {
        temperature: 0.7,
        maxOutputTokens: 1800
      }
    });

    const answer = (result.text || "").trim();
    if (!answer) return res.status(502).json({ error: "Gemini did not return an answer. Please try again." });
    return res.status(200).json({ answer });
  } catch (error) {
    console.error("Gemini request failed:", error?.message || error);
    const status = Number(error?.status) || 500;
    if (status === 429) return res.status(429).json({ error: "Too many requests right now. Please wait a little and try again." });
    if (status === 400) return res.status(400).json({ error: "Gemini could not process that request. Please check your question or photo." });
    return res.status(500).json({ error: "AI service temporarily unavailable. Please try again later." });
  }
}
