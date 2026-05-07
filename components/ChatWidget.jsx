"use client";

import { useEffect, useRef, useState } from "react";
import {
  MessageSquare,
  Send,
  Trash2,
  X,
  History as HistoryIcon,
  Plus,
  MessageCircle,
} from "lucide-react";

function getMode(verificationResult) {
  return verificationResult ? "explainer" : "guide";
}

function initialBotMessage(verificationResult) {
  if (!verificationResult) {
    return "Hi — I’m the Sadaqat assistant.\n\nWhat would you like to verify? Text, image, or video?";
  }
  const label = verificationResult.label ?? "UNKNOWN";
  const conf =
    typeof verificationResult.confidence === "number"
      ? Math.round(verificationResult.confidence)
      : "—";
  const reasons = Array.isArray(verificationResult.explanation)
    ? verificationResult.explanation.filter(Boolean).slice(0, 6)
    : [];
  return (
    `Latest result: ${label} ${conf}%.\n\n` +
    (reasons.length
      ? "Top reasons:\n" + reasons.map((r) => `• ${r}`).join("\n")
      : "No reasoning was recorded for this verification.") +
    "\n\nAsk me anything about this result — I’ll only use the data we already have."
  );
}

async function sendToApi({ message, verificationResult, chatId }) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      verification: verificationResult || undefined,
      chatId,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const reply = typeof data?.reply === "string" ? data.reply : "Request failed.";
    throw new Error(reply);
  }
  return data;
}

async function fetchChats() {
  const res = await fetch("/api/chat");
  if (!res.ok) return [];
  return res.json();
}

async function fetchChatDetails(id) {
  const res = await fetch(`/api/chat?id=${id}`);
  if (!res.ok) throw new Error("Failed to load chat");
  return res.json();
}

async function deleteChatApi(id) {
  await fetch(`/api/chat?id=${id}`, { method: "DELETE" });
}

function MessageBubble({ role, text }) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] whitespace-pre-wrap rounded-lg px-3.5 py-2.5 text-sm leading-relaxed border ${
          isUser
            ? "border-transparent"
            : "border-default text-base-fg"
        }`}
        style={{
          background: isUser ? "var(--text)" : "var(--surface-2)",
          color: isUser ? "var(--bg)" : "var(--text)",
        }}
      >
        {text}
      </div>
    </div>
  );
}

function HistoryView({ onSelect, onNewChat, onClose, isMobile, showClose }) {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChats()
      .then(setChats)
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!confirm("Delete this chat?")) return;
    setChats((prev) => prev.filter((c) => c._id !== id));
    await deleteChatApi(id);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-default px-4 py-3">
        <h3 className="text-sm font-semibold text-base-fg">Conversation history</h3>
        <div className="flex gap-2">
          <button onClick={onNewChat} className="btn btn-secondary btn-sm">
            <Plus className="h-3.5 w-3.5" /> New
          </button>
          {(isMobile || showClose) && (
            <button
              onClick={onClose}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-default text-muted-fg hover:text-base-fg hover:bg-surface-2 transition-colors"
              aria-label="Close"
              title="Close"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {loading ? (
          <p className="px-3 py-4 text-sm text-subtle-fg">Loading…</p>
        ) : chats.length === 0 ? (
          <p className="px-3 py-4 text-sm text-subtle-fg">No conversations yet.</p>
        ) : (
          <ul className="space-y-0.5">
            {chats.map((chat) => (
              <li key={chat._id}>
                <button
                  type="button"
                  onClick={() => onSelect(chat._id)}
                  className="group w-full flex items-center justify-between gap-3 rounded-md px-3 py-2 text-left hover:bg-surface-2 transition-colors"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <MessageCircle className="h-4 w-4 text-subtle-fg shrink-0" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-base-fg">
                        {chat.title || "Untitled"}
                      </span>
                      <span className="block text-xs text-subtle-fg">
                        {new Date(chat.updatedAt || chat.createdAt).toLocaleDateString()}
                      </span>
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={(e) => handleDelete(e, chat._id)}
                    className="opacity-0 group-hover:opacity-100 inline-flex h-7 w-7 items-center justify-center rounded-md text-subtle-fg hover:text-base-fg hover:bg-surface"
                    aria-label="Delete chat"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Panel({ verificationResult, onClose, isMobile, showClose }) {
  const [view, setView] = useState("chat"); // 'chat' | 'history'
  const [chatId, setChatId] = useState(null);

  const mode = getMode(verificationResult);
  const badge = mode === "guide" ? "Guide mode" : "Explaining latest result";

  const [messages, setMessages] = useState(() => [
    { role: "bot", text: initialBotMessage(verificationResult) },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    if (!chatId) {
      setMessages([{ role: "bot", text: initialBotMessage(verificationResult) }]);
    }
  }, [verificationResult, chatId]);

  useEffect(() => {
    if (chatId) {
      setLoading(true);
      fetchChatDetails(chatId)
        .then((data) => {
          if (data && data.messages) setMessages(data.messages);
        })
        .catch(() => setChatId(null))
        .finally(() => setLoading(false));
    }
  }, [chatId]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, loading]);

  const handleSend = async () => {
    const msg = input.trim();
    if (!msg || loading) return;
    setInput("");
    setLoading(true);
    setMessages((prev) => [...prev, { role: "user", text: msg, createdAt: new Date() }]);

    try {
      const { reply, chatId: newId } = await sendToApi({
        message: msg,
        verificationResult,
        chatId,
      });
      if (newId && !chatId) setChatId(newId);
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: reply, createdAt: new Date() },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "Sorry — I couldn’t send that message. Try again?" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    setChatId(null);
    setMessages([{ role: "bot", text: initialBotMessage(verificationResult) }]);
    setView("chat");
  };

  if (view === "history") {
    return (
      <HistoryView
        onSelect={(id) => {
          setChatId(id);
          setView("chat");
        }}
        onNewChat={startNewChat}
        onClose={onClose}
        isMobile={isMobile}
        showClose={showClose}
      />
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-default px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          {chatId && (
            <button
              onClick={startNewChat}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-default text-muted-fg hover:text-base-fg hover:bg-surface-2"
              aria-label="New chat"
              title="Start new"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-base-fg truncate">Sadaqat assistant</p>
            <p className="text-xs text-subtle-fg">{badge}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setView("history")}
            className="btn btn-ghost btn-sm"
          >
            <HistoryIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">History</span>
          </button>
          {(isMobile || showClose) && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-default text-muted-fg hover:text-base-fg hover:bg-surface-2 transition-colors"
              aria-label="Close chat"
              title="Close"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-app">
        {messages.map((m, idx) => (
          <MessageBubble key={idx} role={m.role} text={m.text} />
        ))}
        {loading && (
          <p className="text-xs text-subtle-fg">Thinking…</p>
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-default p-3 bg-surface">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Type a message…"
            rows={1}
            className="field min-h-[44px] max-h-32 flex-1 resize-none"
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="btn btn-primary"
            style={{ height: "2.75rem", width: "2.75rem", padding: 0 }}
            aria-label="Send"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ChatWidget({ verificationResult, variant = "floating" }) {
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (variant === "embedded") {
    return (
      <div className="h-full overflow-hidden rounded-xl border border-default bg-surface">
        <Panel verificationResult={verificationResult} isMobile={false} />
      </div>
    );
  }

  return (
    <>
      {/* Desktop pinned widget — collapsible */}
      <div className="hidden md:block">
        {desktopOpen ? (
          <div className="fixed right-4 top-[calc(var(--nav-h)+1rem)] z-40 flex h-[calc(100vh-var(--nav-h)-2rem)] w-[380px]">
            <div className="flex-1 overflow-hidden rounded-xl border border-default bg-surface shadow-xl">
              <Panel
                verificationResult={verificationResult}
                isMobile={false}
                showClose
                onClose={() => setDesktopOpen(false)}
              />
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setDesktopOpen(true)}
            className="fixed bottom-6 right-6 z-40 btn btn-primary btn-lg shadow-xl"
            aria-label="Open assistant"
          >
            <MessageSquare className="h-4 w-4" />
            Assistant
          </button>
        )}
      </div>

      {/* Mobile FAB + sheet */}
      <div className="md:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="fixed bottom-5 right-5 z-40 btn btn-primary btn-lg shadow-xl"
        >
          <MessageSquare className="h-4 w-4" />
          Assistant
        </button>

        {mobileOpen && (
          <div className="fixed inset-0 z-50">
            <div
              className="absolute inset-0"
              style={{ background: "var(--overlay)" }}
              onClick={() => setMobileOpen(false)}
            />
            <div className="absolute bottom-0 left-0 right-0 h-[80vh] rounded-t-xl border-t border-default bg-surface overflow-hidden">
              <Panel
                verificationResult={verificationResult}
                isMobile
                onClose={() => setMobileOpen(false)}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
