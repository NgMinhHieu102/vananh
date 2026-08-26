"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Heart, Send, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";

type Message = { role: "user" | "assistant"; content: string };
const STORAGE_KEY = "loveReminderChat";
const welcome: Message = { role: "assistant", content: "Chào mình iu ❤️ Hôm nay mình muốn tâm sự hay hỏi điều gì nè?" };

function readableText(value: string) {
  return value
    .replace(/\*\*/g, "")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/^[-*]\s+/gm, "• ")
    .replace(/\s*\|\s*/g, " · ")
    .replace(/(?:\s*·\s*){2,}/g, " · ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(stored) && stored.length) setMessages(stored);
    } catch { /* bắt đầu cuộc trò chuyện mới */ }
  }, []);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-50)));
    const container = messagesRef.current;
    if (container) container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const content = input.trim();
    if (!content || busy) return;
    const next: Message[] = [...messages, { role: "user", content }];
    setMessages(next); setInput(""); setBusy(true); setError("");
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setMessages(current => [...current, { role: "assistant", content: data.message }]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Chưa gửi được tin nhắn.");
    } finally { setBusy(false); }
  };

  const clear = () => { setMessages([welcome]); setError(""); localStorage.removeItem(STORAGE_KEY); };

  return <main className="chat-page flex h-[calc(100dvh-150px)] min-h-0 flex-col">
    <div className="flex items-start justify-between"><PageHeader title="Trò chuyện" subtitle="Một góc nhỏ để mình hỏi han và tâm sự." /><button onClick={clear} className="mt-2 rounded-full p-3 text-stone-400" aria-label="Xóa cuộc trò chuyện"><Trash2 size={18} /></button></div>
    <section className="card flex min-h-0 flex-1 flex-col overflow-hidden" aria-label="Cuộc trò chuyện">
      <div ref={messagesRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4">
        {messages.map((message, index) => <div key={`${index}-${message.role}`} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}><div className={`max-w-[84%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === "user" ? "rounded-br-md bg-rose-700 text-white" : "rounded-bl-md bg-stone-100 text-stone-700"}`}>{readableText(message.content)}</div></div>)}
        {busy && <div className="flex items-center gap-2 text-xs text-stone-400"><Heart size={14} className="animate-pulse text-rose-500" /> Đang trả lời mình…</div>}
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">{error}</p>}
      </div>
      <form onSubmit={submit} className="flex gap-2 border-t border-stone-100 bg-white p-3">
        <input value={input} onChange={event => setInput(event.target.value)} maxLength={1000} className="chat-input field flex-1" placeholder="Mình muốn hỏi gì nè…" aria-label="Tin nhắn" />
        <button disabled={!input.trim() || busy} className="btn btn-primary grid w-12 shrink-0 place-items-center disabled:opacity-40" aria-label="Gửi tin nhắn"><Send size={18} /></button>
      </form>
    </section>
    <p className="mt-3 text-center text-[11px] leading-4 text-stone-400">Lịch sử chỉ lưu trên thiết bị này. Không chia sẻ thông tin quá riêng tư hoặc nhạy cảm.</p>
  </main>;
}
