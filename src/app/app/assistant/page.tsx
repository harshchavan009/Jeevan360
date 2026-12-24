"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  RotateCcw,
  Send,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import { INSURANCE_GLOSSARY } from "@/lib/glossary";
import type { SupportedLanguage } from "@/lib/knowledge-base";
import type { StoredChatMessage } from "@/lib/server-store";

const SAFE_SUGGESTIONS: Record<SupportedLanguage, string[]> = {
  en: [
    "What is the difference between term insurance and endowment?",
    "How does the 30-day free-look period work?",
    "Why is updating my nominee important under Section 39?",
    "Explain Policy Term vs Premium Payment Term.",
  ],
  hi: [
    "टर्म इंश्योरेंस और एंडोमेंट प्लान में क्या अंतर है?",
    "फ्री-लुक अवधि कैसे काम करती है?",
    "धारा 39 के तहत नॉमिनी अपडेट करना क्यों जरूरी है?",
  ],
  gu: [
    "ટર્મ ઈન્સ્યોરન્સ અને એન્ડોમેન્ટ વચ્ચે શું તફાવત છે?",
    "ફ્રી-લુક સમયગાળો કેવી રીતે કામ કરે છે?",
    "નોમિની વિગતો અપડેટ રાખવી કેમ જરૂરી છે?",
  ],
};

export default function AssistantPage() {
  const { language, setLanguage } = useLanguage();
  const [messages, setMessages] = useState<StoredChatMessage[]>([]);
  const [providerConfigured, setProviderConfigured] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, "up" | "down">>({});
  const [glossaryQuery, setGlossaryQuery] = useState("");

  const loadHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/assistant", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        messages: StoredChatMessage[];
        providerConfigured: boolean;
      };
      setMessages(data.messages);
      setProviderConfigured(data.providerConfigured);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const sendQuestion = async (text: string) => {
    const trimmed = text.trim();
    if (trimmed.length < 2 || sending) return;
    setError(null);
    setSending(true);
    setInput("");

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed, language }),
      });
      const data = (await res.json()) as {
        error?: string;
        userMessage?: StoredChatMessage;
        assistantMessage?: StoredChatMessage;
        providerConfigured?: boolean;
      };
      if (!res.ok) {
        setError(data.error ?? "Could not send message.");
        setInput(trimmed);
        return;
      }
      if (data.userMessage && data.assistantMessage) {
        setMessages((prev) => [...prev, data.userMessage!, data.assistantMessage!]);
      }
      if (typeof data.providerConfigured === "boolean") {
        setProviderConfigured(data.providerConfigured);
      }
    } catch {
      setError("Network error while reaching Bhasha Assistant.");
      setInput(trimmed);
    } finally {
      setSending(false);
    }
  };

  const handleClear = async () => {
    const res = await fetch("/api/assistant", { method: "DELETE" });
    if (res.ok) setMessages([]);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  const filteredGlossary = INSURANCE_GLOSSARY.filter(
    (g) =>
      !glossaryQuery.trim() ||
      g.term.toLowerCase().includes(glossaryQuery.toLowerCase()) ||
      g.definition[language].toLowerCase().includes(glossaryQuery.toLowerCase())
  ).slice(0, 12);

  return (
    <div className="space-y-5">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[var(--color-border)]">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-[var(--color-navy)]">Bhasha Assistant</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Grounded insurance literacy in your selected header language ({language.toUpperCase()}). Educational only; refuses to invent insurer quotes.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
            className="field-input !min-h-[32px] !py-1 !text-xs !w-auto"
            aria-label="Response language"
          >
            {(["en", "hi", "gu"] as SupportedLanguage[]).map((code) => (
              <option key={code} value={code}>
                {LANGUAGE_LABELS[code]}
              </option>
            ))}
          </select>
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-[4px] bg-[var(--color-subtle)] text-[var(--color-text-secondary)]">
            {providerConfigured ? "Live AI (RAG grounded)" : "Local educational mode"}
          </span>
          {messages.length > 0 && (
            <button type="button" onClick={handleClear} className="btn-secondary !h-8 !px-3 !text-xs">
              <Trash2 className="w-3.5 h-3.5" /> Clear chat
            </button>
          )}
        </div>
      </header>

      {error && (
        <div role="alert" className="rounded-[6px] border border-red-200 bg-[var(--color-crimson-soft)] px-4 py-2.5 text-sm text-[var(--color-crimson)]">
          {error}
        </div>
      )}

      {/* Two-Pane Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Pane: Multilingual Glossary Quick Lookup (42 terms) */}
        <aside className="lg:col-span-4 surface-panel bg-white p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--color-navy)] inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[var(--color-teal)]" /> Glossary ({INSURANCE_GLOSSARY.length} terms)
            </h2>
          </div>
          <input
            type="search"
            value={glossaryQuery}
            onChange={(e) => setGlossaryQuery(e.target.value)}
            placeholder="Filter terms (e.g. free-look, rider)"
            className="field-input !min-h-[34px] !py-1.5 !text-xs"
            aria-label="Filter glossary terms"
          />
          <ul className="divide-y divide-[var(--color-border)] max-h-[420px] overflow-y-auto text-xs">
            {filteredGlossary.map((item) => (
              <li key={item.id} className="py-2.5 space-y-1">
                <button
                  type="button"
                  onClick={() => sendQuestion(`Explain ${item.term}`)}
                  className="font-bold text-[var(--color-navy)] hover:text-[var(--color-teal)] text-left cursor-pointer"
                >
                  {item.term}
                </button>
                <p className="text-[var(--color-text-secondary)] leading-snug">
                  {item.definition[language]}
                </p>
              </li>
            ))}
          </ul>
        </aside>

        {/* Right Pane: Conversation */}
        <section className="lg:col-span-8 surface-panel bg-white flex flex-col min-h-[500px] overflow-hidden">
          <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[480px]">
            {loading ? (
              <p className="text-sm text-[var(--color-text-muted)]">Loading conversation...</p>
            ) : messages.length === 0 ? (
              <div className="py-10 space-y-4 text-center">
                <p className="text-sm text-[var(--color-text-secondary)]">
                  Ask a question or select a topic from the glossary on the left.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {SAFE_SUGGESTIONS[language].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendQuestion(q)}
                      className="text-xs font-medium px-3 py-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-canvas)] hover:border-[var(--color-teal)] text-[var(--color-navy)] cursor-pointer text-left"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m, idx) => (
                <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[88%] rounded-[8px] px-4 py-3 text-sm space-y-2 ${
                      m.role === "user"
                        ? "bg-[var(--color-navy)] text-white"
                        : "bg-[var(--color-canvas)] border border-[var(--color-border)] text-[var(--color-text)]"
                    }`}
                  >
                    <p className="leading-relaxed whitespace-pre-wrap">{m.content}</p>

                    {m.role === "assistant" && (
                      <div className="pt-2 border-t border-[var(--color-border)]/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--color-text-muted)]">
                        <div className="flex flex-wrap gap-2">
                          {m.sources.map((src) => (
                            <a
                              key={`${m.id}-${src.title}`}
                              href={src.url}
                              target={src.url.startsWith("http") ? "_blank" : undefined}
                              rel={src.url.startsWith("http") ? "noreferrer" : undefined}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[4px] bg-[var(--color-teal-soft)] text-[var(--color-teal)] font-medium hover:underline"
                            >
                              {src.title}
                              {src.url.startsWith("http") && <ExternalLink className="w-2.5 h-2.5" />}
                            </a>
                          ))}
                        </div>
                        <div className="inline-flex items-center gap-1.5">
                          <button type="button" onClick={() => handleCopy(m.id, m.content)} className="hover:text-[var(--color-navy)] p-0.5 cursor-pointer" aria-label="Copy response">
                            {copiedId === m.id ? <Check className="w-3.5 h-3.5 text-[var(--color-forest)]" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFeedbackMap((p) => ({ ...p, [m.id]: "up" }));
                              fetch("/api/feedback", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ messageId: m.id, vote: "up" }),
                              }).catch(() => {});
                            }}
                            className={`p-0.5 cursor-pointer ${feedbackMap[m.id] === "up" ? "text-[var(--color-forest)]" : ""}`}
                            aria-label="Helpful"
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFeedbackMap((p) => ({ ...p, [m.id]: "down" }));
                              fetch("/api/feedback", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ messageId: m.id, vote: "down" }),
                              }).catch(() => {});
                            }}
                            className={`p-0.5 cursor-pointer ${feedbackMap[m.id] === "down" ? "text-[var(--color-crimson)]" : ""}`}
                            aria-label="Not helpful"
                          >
                            <ThumbsDown className="w-3.5 h-3.5" />
                          </button>
                          {idx === messages.length - 1 && messages[idx - 1]?.role === "user" && (
                            <button type="button" onClick={() => sendQuestion(messages[idx - 1]!.content)} className="hover:text-[var(--color-navy)] p-0.5 cursor-pointer" aria-label="Regenerate response">
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {sending && (
              <div className="text-xs text-[var(--color-text-muted)] italic">
                Searching grounded educational references...
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="p-3.5 border-t border-[var(--color-border)] bg-[var(--color-canvas)] flex gap-2"
          >
            <label htmlFor="assistant-input" className="sr-only">Ask Bhasha Assistant</label>
            <input
              id="assistant-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                language === "hi"
                  ? "अपना बीमा प्रश्न लिखें..."
                  : language === "gu"
                    ? "વીમા સંબંધિત તમારો પ્રશ્ન લખો..."
                    : "Ask about term vs endowment, free-look, exclusions, nominee..."
              }
              className="field-input flex-1"
              disabled={sending}
            />
            <button type="submit" disabled={sending || input.trim().length < 2} className="btn-primary shrink-0">
              <Send className="w-4 h-4" /> Send
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
