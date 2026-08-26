"use client";

import { useState } from "react";
import { Plus, Send } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Toast } from "@/components/Toast";

const actions = [
  { emoji: "☔", label: "Nhắc mang áo mưa", type: "rain", note: "Trời có thể mưa, nhớ mang áo mưa nha." },
  { emoji: "🎒", label: "Kiểm tra đồ", type: "morning", note: "Nhắc mình kiểm tra đồ trước khi đi làm." },
  { emoji: "🚗", label: "Đi cẩn thận", type: "work", note: "Gửi một lời chúc đi làm an toàn." },
  { emoji: "🏠", label: "Về nhà cẩn thận", type: "home", note: "Nhắc kiểm tra đồ trước khi tan làm." },
  { emoji: "❤️", label: "Anh nhớ em", type: "love", note: "Một lời nhắn nhỏ, không cần lý do." }
];

export default function SenderPage() {
  const [toast, setToast] = useState("");
  const [error, setError] = useState(false);
  const [sending, setSending] = useState<string | null>(null);
  const [customTitle, setCustomTitle] = useState("");
  const [customMessage, setCustomMessage] = useState("");

  const send = async (type: string, custom?: { title: string; message: string }) => {
    setSending(type); setToast("");
    try {
      const response = await fetch("/api/notifications/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, ...custom })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setError(false); setToast("Đã gửi lời nhắc cho mình ❤️");
    } catch (cause) {
      setError(true);
      setToast(cause instanceof Error ? cause.message : "Chưa gửi được lời nhắc");
    } finally {
      setSending(null); setTimeout(() => setToast(""), 4000);
    }
  };

  const sendCustom = async () => {
    const message = customMessage.trim();
    if (!message) {
      setError(true); setToast("Mình nhập nội dung lời nhắc trước nha");
      setTimeout(() => setToast(""), 4000); return;
    }
    await send("custom", { title: customTitle.trim() || "Mình ơi ❤️", message });
    setCustomTitle(""); setCustomMessage("");
  };

  return <main className="space-y-5">
    <Toast message={toast} error={error} />
    <PageHeader title="Gửi lời nhắc" subtitle="Góc nhỏ để gửi lời quan tâm đến mình." />
    <section className="card bg-gradient-to-br from-[#fff4f3] to-white p-5">
      <p className="eyebrow">Gửi bằng yêu thương</p>
      <h2 className="mt-2 text-xl font-extrabold">Hôm nay muốn nhắc mình điều gì?</h2>
      <p className="mt-2 text-sm leading-6 text-stone-500">Chạm một lựa chọn để gửi ngay đến điện thoại của mình.</p>
    </section>
    <section className="space-y-3" aria-label="Các lời nhắc gửi nhanh">
      {actions.map(action => <button key={action.type} disabled={sending !== null} onClick={() => send(action.type)} className="card flex min-h-20 w-full items-center gap-4 p-4 text-left transition active:scale-[.99] disabled:opacity-60">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-rose-50 text-2xl">{action.emoji}</span>
        <span className="min-w-0 flex-1"><strong className="block text-sm">{action.label}</strong><span className="mt-1 block text-xs leading-5 text-stone-500">{action.note}</span></span>
        <Send size={17} className="shrink-0 text-rose-600" />
      </button>)}
    </section>
    <section className="card p-5">
      <div className="flex items-center gap-2"><Plus size={19} className="text-rose-600" /><h2 className="section-title">Tạo lời nhắc riêng</h2></div>
      <label className="mt-4 block text-xs font-bold text-stone-500">Tiêu đề
        <input className="field mt-1.5" maxLength={50} placeholder="Mình ơi ❤️" value={customTitle} onChange={event => setCustomTitle(event.target.value)} />
      </label>
      <label className="mt-4 block text-xs font-bold text-stone-500">Nội dung
        <textarea className="field mt-1.5 min-h-28 resize-none" maxLength={180} placeholder="Nhập điều mình muốn nhắc..." value={customMessage} onChange={event => setCustomMessage(event.target.value)} />
      </label>
      <button disabled={sending !== null || !customMessage.trim()} onClick={sendCustom} className="btn btn-primary mt-4 flex w-full items-center justify-center gap-2 disabled:opacity-50"><Send size={17} />{sending === "custom" ? "Đang gửi..." : "Gửi lời nhắc riêng"}</button>
    </section>
    <p className="px-4 text-center text-xs leading-5 text-stone-400">Thông báo được gửi đến thiết bị đã kết nối trên Vercel.</p>
  </main>;
}
