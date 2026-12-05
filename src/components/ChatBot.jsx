import React, { useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import ChatMarkdown from "./ChatMarkdown";
import useGeminiChat from "../hooks/useGeminiChat";
import { GEMINI_MODEL } from "../services/gemini";
import { questData } from "../data/projectData";

const SUGGESTIONS = [
  "Explain let vs const in JavaScript",
  "Make me a 3-day study plan",
  "How do I earn XP faster?",
  "Quiz me on HTML & CSS",
];

/** Builds the system prompt. Only whitelisted profile fields go in — never the password. */
function buildSystemInstruction({ user, level, xp, coins, rankTitle, page }) {
  const quests = questData.map((q) => q.title).join("; ");
  return [
    "You are Evo, the friendly study mentor inside EVOCORE, a gamified personal-growth and learning platform for students.",
    "Help with coding, studying, projects, career questions and using the app. Be encouraging, practical and concise (usually under 150 words).",
    "Use short markdown: bullets, **bold** for key terms, and fenced code blocks for code. When you explain code, explain the idea first.",
    "If asked to quiz the student, ask one question at a time and wait for their answer.",
    "Only state facts about the student's account that appear below; never invent XP, quests or rewards.",
    "",
    "Student profile:",
    `- Name: ${user.name || "Student"}`,
    user.university ? `- University: ${user.university}${user.year ? ` (${user.year})` : ""}` : null,
    user.branch ? `- Branch: ${user.branch}` : null,
    user.specialization ? `- Interested in: ${user.specialization}` : null,
    level ? `- Level ${level} (${rankTitle}), ${xp} XP, ${coins} coins` : null,
    `- Currently viewing the "${page}" page`,
    "",
    `Daily quests available: ${quests}.`,
    "App sections: Home, Roadmaps, Quests, Projects, XP & Levels, Rewards, Leaderboard, Resources, Notes, Settings.",
    "Completing quizzes and coding practice earns XP and coins.",
  ].filter((line) => line !== null).join("\n");
}

function KeySetup({ onSave, onCancel, canCancel, error }) {
  const [value, setValue] = useState("");
  return (
    <form className="chat-setup" onSubmit={(event) => { event.preventDefault(); if (value.trim()) onSave(value); }}>
      <span className="chat-setup-icon"><Icon name="key" size={20} /></span>
      <h3>Connect Gemini</h3>
      {error ? <p className="chat-setup-error" role="alert">{error}</p> : <p>Paste a free Gemini API key to chat with Evo. It's stored only in this browser.</p>}
      <label className="sr-only" htmlFor="gemini-key">Gemini API key</label>
      <input id="gemini-key" type="password" autoComplete="off" spellCheck="false" value={value} onChange={(event) => setValue(event.target.value)} placeholder="AIza…" data-autofocus />
      <button type="submit" className="primary full" disabled={!value.trim()}>Save key</button>
      {canCancel && <button type="button" className="ghost full" onClick={onCancel}>Cancel</button>}
      <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Get a key from Google AI Studio</a>
    </form>
  );
}

export default function ChatBot({ user, level, xp, coins, rankTitle, page }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [editingKey, setEditingKey] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const launcherRef = useRef(null);

  const systemInstruction = useMemo(
    () => buildSystemInstruction({ user, level, xp, coins, rankTitle, page }),
    [user, level, xp, coins, rankTitle, page],
  );
  const { messages, busy, keyError, hasKey, send, stop, clear, updateKey, retry } = useGeminiChat(systemInstruction);
  const showSetup = !hasKey || editingKey;

  // Keep the newest text in view while a reply streams in.
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, open, showSetup]);

  useEffect(() => {
    if (open && !showSetup) inputRef.current?.focus();
  }, [open, showSetup]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") { setOpen(false); launcherRef.current?.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function submit(event) {
    event.preventDefault();
    if (!draft.trim() || busy) return;
    send(draft);
    setDraft("");
  }

  function onInputKey(event) {
    if (event.key === "Enter" && !event.shiftKey) submit(event);
  }

  function autosize(event) {
    setDraft(event.target.value);
    event.target.style.height = "auto";
    event.target.style.height = `${Math.min(event.target.scrollHeight, 120)}px`;
  }

  return (
    <>
      <button ref={launcherRef} type="button" className={`chat-launcher${open ? " is-open" : ""}`} onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close Evo assistant" : "Open Evo assistant"} aria-expanded={open} aria-controls="evo-chat">
        <Icon name={open ? "close" : "sparkles"} size={22} />
      </button>

      {open && (
        <section id="evo-chat" className="chat-panel" role="dialog" aria-label="Evo assistant">
          <header className="chat-head">
            <span className="chat-avatar"><Icon name="bot" size={18} /></span>
            <div className="chat-title">
              <b>Evo</b>
              <small title={`Model: ${GEMINI_MODEL}`}>Study mentor · Powered by Gemini</small>
            </div>
            <button type="button" className="icon-btn" onClick={() => setEditingKey(true)} aria-label="Change API key" title="Change API key"><Icon name="key" size={15} /></button>
            <button type="button" className="icon-btn" onClick={clear} disabled={!messages.length} aria-label="Clear conversation" title="Clear conversation"><Icon name="eraser" size={15} /></button>
            <button type="button" className="icon-btn" onClick={() => { setOpen(false); launcherRef.current?.focus(); }} aria-label="Close chat"><Icon name="close" size={15} /></button>
          </header>

          {showSetup ? (
            <KeySetup
              canCancel={hasKey}
              error={keyError}
              onCancel={() => setEditingKey(false)}
              onSave={(key) => { updateKey(key); setEditingKey(false); }}
            />
          ) : (
            <>
              <div className="chat-messages" ref={listRef} role="log" aria-live="polite" aria-label="Conversation">
                {!messages.length && (
                  <div className="chat-welcome">
                    <h3>Hi{user.name ? `, ${user.name.split(" ")[0]}` : ""}! I'm Evo.</h3>
                    <p>Ask me about code, your studies, or how to level up faster.</p>
                    <div className="chat-suggestions">
                      {SUGGESTIONS.map((text) => (
                        <button type="button" key={text} onClick={() => send(text)} disabled={busy}>{text}</button>
                      ))}
                    </div>
                  </div>
                )}
                {messages.map((message) => (
                  <div key={message.id} className={`chat-row ${message.role === "user" ? "from-user" : "from-bot"}${message.error ? " is-error" : ""}`}>
                    <div className="chat-bubble">
                      {message.role === "user" || message.error
                        ? <p>{message.text}</p>
                        : message.text
                          ? <ChatMarkdown text={message.text} />
                          : <span className="chat-typing" aria-label="Evo is typing"><i /><i /><i /></span>}
                      {message.error && message.retryText && (
                        <button type="button" className="chat-retry" onClick={() => retry(message)}>Try again</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <form className="chat-compose" onSubmit={submit}>
                <label className="sr-only" htmlFor="chat-input">Message Evo</label>
                <textarea id="chat-input" ref={inputRef} rows={1} value={draft} onChange={autosize} onKeyDown={onInputKey} placeholder="Ask Evo anything…" maxLength={2000} />
                {busy ? (
                  <button type="button" className="icon-btn chat-send is-stop" onClick={stop} aria-label="Stop generating"><Icon name="stop" size={15} /></button>
                ) : (
                  <button type="submit" className="chat-send" disabled={!draft.trim()} aria-label="Send message"><Icon name="send" size={16} /></button>
                )}
              </form>
              <p className="chat-foot">Evo can make mistakes. Double-check important answers.</p>
            </>
          )}
        </section>
      )}
    </>
  );
}
