"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { DisplayMessage, ChatMessage, AnalysisResult } from "@/lib/types";

const URGENCY_CONFIG = {
  low: { label: "Low", color: "text-emerald-400", bg: "bg-emerald-400/10", dot: "bg-emerald-400" },
  medium: { label: "Medium", color: "text-amber-400", bg: "bg-amber-400/10", dot: "bg-amber-400" },
  high: { label: "High", color: "text-red-400", bg: "bg-red-400/10", dot: "bg-red-400" },
};

function AnalysisPanel({ analysis }: { analysis: AnalysisResult }) {
  const urgency = URGENCY_CONFIG[analysis.urgency] || URGENCY_CONFIG.low;

  return (
    <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.03] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-white/[0.06] flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
        <span className="text-[10px] font-semibold tracking-widest text-white/30 uppercase">
          Signal Analysis
        </span>
      </div>
      <div className="grid grid-cols-2 gap-px bg-white/[0.04]">
        <AnalysisTile label="Intent" value={analysis.intent} icon="⟡" />
        <AnalysisTile label="Tone" value={analysis.tone} icon="◈" />
        <div className="bg-[#0f0f14] px-4 py-3">
          <p className="text-[10px] font-medium text-white/30 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <span>◉</span> Urgency
          </p>
          <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full ${urgency.bg}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${urgency.dot}`} />
            <span className={`text-xs font-semibold ${urgency.color}`}>{urgency.label}</span>
          </div>
        </div>
        <AnalysisTile label="Response Style" value={analysis.response_style} icon="◇" />
      </div>
      <div className="bg-[#0f0f14] px-4 py-3 border-t border-white/[0.04]">
        <p className="text-[10px] font-medium text-white/30 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
          <span>→</span> Desired Outcome
        </p>
        <p className="text-xs text-white/60 leading-relaxed">{analysis.extracted_outcome}</p>
      </div>
    </div>
  );
}

function AnalysisTile({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="bg-[#0f0f14] px-4 py-3">
      <p className="text-[10px] font-medium text-white/30 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
        <span>{icon}</span> {label}
      </p>
      <p className="text-xs text-white/70 font-medium capitalize">{value.replace(/_/g, " ")}</p>
    </div>
  );
}

function MessageBubble({ msg }: { msg: DisplayMessage }) {
  const isUser = msg.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} group`}>
      <div className={`max-w-[82%] ${isUser ? "order-2" : ""}`}>
        {!isUser && (
          <div className="flex items-center gap-2 mb-2">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
              <span className="text-[8px] font-bold text-white">A</span>
            </div>
            <span className="text-[10px] font-semibold text-white/25 tracking-wider uppercase">Agent</span>
          </div>
        )}

        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
            isUser
              ? "bg-violet-600/90 text-white rounded-tr-sm shadow-lg shadow-violet-900/30"
              : "bg-white/[0.06] text-white/85 rounded-tl-sm border border-white/[0.05]"
          }`}
        >
          {msg.content}
        </div>

        <div className={`mt-1 flex items-center gap-1.5 ${isUser ? "justify-end" : ""}`}>
          <span className="text-[10px] text-white/20">
            {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>

        {!isUser && msg.analysis && <AnalysisPanel analysis={msg.analysis} />}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
          <span className="text-[8px] font-bold text-white">A</span>
        </div>
      </div>
      <div className="ml-2 px-4 py-3.5 bg-white/[0.06] border border-white/[0.05] rounded-2xl rounded-tl-sm flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-violet-400"
            style={{
              animation: "bounce 1.2s ease-in-out infinite",
              animationDelay: `${i * 0.2}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [model, setModel] = useState<"llama-3.1-8b-instant" | "llama-3.3-70b-versatile">("llama-3.1-8b-instant");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const getHistory = (): ChatMessage[] => {
    return messages.slice(-8).map((m) => ({
      role: m.role,
      content: m.role === "assistant" ? m.content : m.content,
    }));
  };

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    setError(null);
    const userMsg: DisplayMessage = {
      id: Date.now().toString(),
      role: "user",
      content: trimmed,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: getHistory(),
          model,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      const assistantMsg: DisplayMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.reply,
        analysis: data,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to send message";
      setError(msg);
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError(null);
    inputRef.current?.focus();
  };

  return (
    <div className="flex flex-col h-screen bg-[#09090e] text-white font-sans">
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .msg-appear { animation: fadeSlideUp 0.3s ease-out forwards; }
        textarea { field-sizing: content; }
      `}</style>

      {/* Header */}
      <header className="flex-shrink-0 border-b border-white/[0.06] bg-[#09090e]/80 backdrop-blur-xl sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 via-indigo-500 to-blue-600 flex items-center justify-center shadow-lg shadow-violet-900/40">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#09090e]" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white tracking-tight">Adaptive Agent</h1>
              <p className="text-[10px] text-white/30 tracking-wider">INTENT · TONE · URGENCY</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={model}
              onChange={(e) => setModel(e.target.value as typeof model)}
              className="text-[11px] bg-white/[0.05] border border-white/[0.08] text-white/60 rounded-lg px-2.5 py-1.5 cursor-pointer hover:bg-white/[0.08] transition-colors outline-none"
            >
              <option value="llama-3.1-8b-instant">Llama 3.1 8B</option>
              <option value="llama-3.3-70b-versatile">Llama 3.3 70B</option>
            </select>

            {messages.length > 0 && (
              <button
                onClick={clearChat}
                className="text-[11px] text-white/30 hover:text-white/60 transition-colors px-2.5 py-1.5 rounded-lg hover:bg-white/[0.05]"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/20 to-indigo-600/20 border border-violet-500/20 flex items-center justify-center mb-5">
                <svg className="w-7 h-7 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-white/80 mb-2">Real-Time Adaptive Conversation</h2>
              <p className="text-sm text-white/30 max-w-sm leading-relaxed mb-8">
                Every message is analyzed for intent, tone, and urgency. The agent adapts its response style in real time.
              </p>
              <div className="grid grid-cols-2 gap-2 w-full max-w-sm">
                {[
                  "I'm really frustrated with this product",
                  "Can you explain how this works?",
                  "I need help URGENTLY right now!",
                  "Just browsing, what can you do?",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => { setInput(suggestion); inputRef.current?.focus(); }}
                    className="text-left text-xs text-white/40 hover:text-white/70 bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.05] hover:border-white/[0.1] rounded-xl px-3 py-2.5 transition-all leading-snug"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div key={msg.id} className="msg-appear">
              <MessageBubble msg={msg} />
            </div>
          ))}

          {isLoading && <TypingIndicator />}

          {error && (
            <div className="flex items-start gap-3 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl">
              <span className="text-red-400 text-sm">⚠</span>
              <div>
                <p className="text-xs font-semibold text-red-400 mb-0.5">Error</p>
                <p className="text-xs text-red-300/80">{error}</p>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </main>

      {/* Input */}
      <footer className="flex-shrink-0 border-t border-white/[0.06] bg-[#09090e]/80 backdrop-blur-xl">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-end gap-3 bg-white/[0.04] border border-white/[0.08] rounded-2xl px-4 py-3 focus-within:border-violet-500/40 focus-within:bg-white/[0.06] transition-all">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message the agent... (Shift+Enter for new line)"
              rows={1}
              className="flex-1 bg-transparent text-sm text-white placeholder-white/20 outline-none resize-none max-h-32 leading-relaxed"
              disabled={isLoading}
              style={{ minHeight: "24px" }}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || isLoading}
              className="flex-shrink-0 w-8 h-8 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:bg-white/[0.05] disabled:cursor-not-allowed transition-all flex items-center justify-center group"
            >
              {isLoading ? (
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <svg className="w-3.5 h-3.5 text-white group-disabled:text-white/20 translate-x-px" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                </svg>
              )}
            </button>
          </div>
          <p className="text-center text-[10px] text-white/15 mt-2.5 tracking-wide">
            Powered by Groq · {model} · Llama 3 open weights
          </p>
        </div>
      </footer>
    </div>
  );
}
