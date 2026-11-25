import { useCallback, useEffect, useRef, useState } from "react";
import { GeminiError, getStoredKey, saveKey, streamChat } from "../services/gemini";

const HISTORY_STORAGE = "evocore-chat";
const MAX_STORED = 40;   // messages kept in the browser
const MAX_SENT = 20;     // most recent messages sent to Gemini as context

function loadMessages() {
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_STORAGE) || "[]");
    return Array.isArray(saved) ? saved.filter((m) => m && typeof m.text === "string" && !m.error) : [];
  } catch {
    return [];
  }
}

let counter = 0;
const makeId = () => `${Date.now()}-${counter++}`;

/**
 * Chat state for the EVOCORE assistant: message list, streaming, stop/clear, API key handling.
 * `systemInstruction` is rebuilt by the caller so the bot always knows the current page and progress.
 */
export default function useGeminiChat(systemInstruction) {
  const [messages, setMessages] = useState(loadMessages);
  const [apiKey, setApiKey] = useState(getStoredKey);
  const [busy, setBusy] = useState(false);
  const [keyError, setKeyError] = useState("");
  const abortRef = useRef(null);
  const instructionRef = useRef(systemInstruction);
  const messagesRef = useRef(messages);
  const busyRef = useRef(false);
  const keyRef = useRef(apiKey);
  instructionRef.current = systemInstruction;
  messagesRef.current = messages;
  keyRef.current = apiKey;

  useEffect(() => {
    try { localStorage.setItem(HISTORY_STORAGE, JSON.stringify(messages.filter((m) => !m.error).slice(-MAX_STORED))); } catch { /* optional */ }
  }, [messages]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = useCallback(async (rawText) => {
    const text = rawText.trim();
    if (!text || busyRef.current) return;
    const userMessage = { id: makeId(), role: "user", text };
    const replyId = makeId();
    // Leave out failed exchanges (an error reply and the question it answered) so roles keep alternating.
    const prior = messagesRef.current.filter((m, i, all) => !m.error && !all[i + 1]?.error);
    const history = [...prior, userMessage].slice(-MAX_SENT)
      .map((m) => ({ role: m.role, text: m.text }));
    // Gemini requires the first turn to come from the user.
    while (history.length && history[0].role !== "user") history.shift();

    setMessages((prev) => [...prev, userMessage, { id: replyId, role: "model", text: "", pending: true }]);
    busyRef.current = true;
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamChat({
        apiKey: keyRef.current, history, signal: controller.signal, systemInstruction: instructionRef.current,
        onToken: (chunk) => setMessages((prev) => prev.map((m) => m.id === replyId ? { ...m, text: m.text + chunk } : m)),
      });
      setMessages((prev) => prev.map((m) => m.id === replyId ? { ...m, pending: false } : m));
    } catch (error) {
      if (error.name === "AbortError") {
        // Stopped by the student: keep whatever arrived, drop the reply if nothing did.
        setMessages((prev) => prev.flatMap((m) => m.id !== replyId ? [m] : m.text ? [{ ...m, pending: false }] : []));
      } else {
        const message = error instanceof GeminiError ? error.message : "Something went wrong. Try again.";
        if (error.code === "BAD_KEY") { setApiKey(""); setKeyError(message); }
        setMessages((prev) => prev.map((m) => m.id === replyId
          ? { id: replyId, role: "model", text: message, error: true, retryText: text } : m));
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
      abortRef.current = null;
    }
  }, []);

  const stop = useCallback(() => abortRef.current?.abort(), []);

  const clear = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
  }, []);

  const updateKey = useCallback((key) => {
    const clean = key.trim();
    saveKey(clean);
    setKeyError("");
    keyRef.current = clean || getStoredKey();
    setApiKey(keyRef.current);
  }, []);

  /** Drops a failed reply and its question, then asks again. */
  const retry = useCallback((errorMessage) => {
    if (busyRef.current) return;
    const current = messagesRef.current;
    const index = current.findIndex((m) => m.id === errorMessage.id);
    if (index < 1) return;
    const pruned = current.filter((_, i) => i !== index && i !== index - 1);
    messagesRef.current = pruned;   // send() reads the ref, so it sees the pruned list immediately
    setMessages(pruned);
    send(errorMessage.retryText);
  }, [send]);

  return { messages, busy, keyError, hasKey: Boolean(apiKey), send, stop, clear, updateKey, retry };
}
