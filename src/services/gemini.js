/**
 * Thin client for the Gemini API (generativelanguage.googleapis.com).
 * Streams a reply over server-sent events so text appears as it is generated.
 */
export const GEMINI_MODEL = import.meta.env.VITE_GEMINI_MODEL || "gemini-3.5-flash";
const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";
const KEY_STORAGE = "evocore-gemini-key";

/** A key pasted into the chat panel wins; otherwise fall back to the build-time env var. */
export function getStoredKey() {
  try {
    const pasted = localStorage.getItem(KEY_STORAGE);
    if (pasted) return pasted;
  } catch { /* storage unavailable */ }
  return import.meta.env.VITE_GEMINI_API_KEY || "";
}

export function hasEnvKey() {
  return Boolean(import.meta.env.VITE_GEMINI_API_KEY);
}

export function saveKey(key) {
  try {
    if (key) localStorage.setItem(KEY_STORAGE, key);
    else localStorage.removeItem(KEY_STORAGE);
  } catch { /* storage unavailable: the key lives for this session only */ }
}

export class GeminiError extends Error {
  constructor(message, { status, code } = {}) {
    super(message);
    this.name = "GeminiError";
    this.status = status;
    this.code = code;
  }
}

function friendlyMessage(status, apiMessage = "") {
  if (status === 400 && /api key/i.test(apiMessage)) return "That API key was rejected. Check it and try again.";
  if (status === 401 || status === 403) return "This API key can't use the Gemini API. Check the key and that the API is enabled for it.";
  if (status === 404) return `Model "${GEMINI_MODEL}" wasn't found. Set VITE_GEMINI_MODEL to a model your key can use.`;
  if (status === 429) return "Rate limit reached. Wait a few seconds and try again.";
  if (status >= 500) return "Gemini is having trouble right now. Try again in a moment.";
  return apiMessage || "Something went wrong talking to Gemini.";
}

/**
 * Sends the conversation and calls onToken(textChunk) as the reply streams in.
 * @param {{role: "user"|"model", text: string}[]} history
 * @returns {Promise<string>} the full reply text
 */
export async function streamChat({ apiKey, history, systemInstruction, signal, onToken }) {
  if (!apiKey) throw new GeminiError("Add a Gemini API key to start chatting.", { code: "NO_KEY" });

  let response;
  try {
    response = await fetch(`${ENDPOINT}/${GEMINI_MODEL}:streamGenerateContent?alt=sse`, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: history.map((turn) => ({ role: turn.role, parts: [{ text: turn.text }] })),
        generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
      }),
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new GeminiError("Couldn't reach Gemini. Check your internet connection.", { code: "NETWORK" });
  }

  if (!response.ok) {
    let apiMessage = "";
    try { apiMessage = (await response.json())?.error?.message || ""; } catch { /* non-JSON error body */ }
    const badKey = response.status === 401 || response.status === 403 || (response.status === 400 && /api key/i.test(apiMessage));
    throw new GeminiError(friendlyMessage(response.status, apiMessage), { status: response.status, code: badKey ? "BAD_KEY" : undefined });
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let full = "";
  let blocked = "";

  function handleEvent(raw) {
    const data = raw.split("\n").filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trim()).join("");
    if (!data || data === "[DONE]") return;
    let json;
    try { json = JSON.parse(data); } catch { return; }
    if (json.promptFeedback?.blockReason) blocked = "That message was blocked by Gemini's safety filters. Try rephrasing it.";
    const candidate = json.candidates?.[0];
    const text = candidate?.content?.parts?.map((part) => part.text || "").join("") || "";
    if (text) { full += text; onToken?.(text); }
    if (candidate?.finishReason === "SAFETY" && !full) blocked = "Gemini couldn't answer that one. Try asking it differently.";
  }

  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
    let boundary;
    while ((boundary = buffer.indexOf("\n\n")) >= 0) {
      handleEvent(buffer.slice(0, boundary));
      buffer = buffer.slice(boundary + 2);
    }
  }
  if (buffer.trim()) handleEvent(buffer);

  if (!full && blocked) throw new GeminiError(blocked, { code: "BLOCKED" });
  if (!full) throw new GeminiError("Gemini sent back an empty reply. Try again.", { code: "EMPTY" });
  return full;
}
