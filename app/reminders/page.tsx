"use client";
import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Toast } from "@/components/Toast";
import type { CustomReminder } from "@/lib/types";
import { getCustomReminders, getSettings, getSyncSecret, saveCustomReminders } from "@/lib/storage";

const blank: Omit<CustomReminder, "id"> = { name: "", time: "10:30", message: "", weather: "None", active: true };
export default function RemindersPage() {
  const [items, setItems] = useState<CustomReminder[]>([]); const [form, setForm] = useState(blank); const [toast, setToast] = useState(""); const [error, setError] = useState(false);
  useEffect(() => setItems(getCustomReminders()), []);
  const sync = async (customReminders: CustomReminder[]) => {
    const secret = getSyncSecret();
    if (!secret) throw new Error("Hãy nhập Mã kết nối trong Cài đặt trước");
    const response = await fetch("/api/reminders/sync", { method: "POST", headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" }, body: JSON.stringify({ settings: getSettings(), customReminders }) });
    const data = await response.json(); if (!response.ok) throw new Error(data.error || "Không thể đồng bộ lời nhắc");
  };
  const save = async () => {
    if (!form.name.trim() || !form.message.trim()) { setError(true); setToast("Vui lòng nhập tên và nội dung"); return; }
    const next = [...items, { ...form, id: crypto.randomUUID() }]; setItems(next); saveCustomReminders(next);
    try { await sync(next); setForm(blank); setError(false); setToast("Đã lưu và đồng bộ lời nhắc tự động ❤️"); }
    catch (cause) { setError(true); setToast(cause instanceof Error ? cause.message : "Không thể đồng bộ lời nhắc"); }
    setTimeout(() => setToast(""), 4000);
  };
  const remove = async (id: string) => {
    const next = items.filter(i => i.id !== id); setItems(next); saveCustomReminders(next);
    try { await sync(next); setError(false); setToast("Đã xóa lời nhắc"); }
    catch (cause) { setError(true); setToast(cause instanceof Error ? cause.message : "Không thể đồng bộ lời nhắc"); }
    setTimeout(() => setToast(""), 4000);
  };
  return <main className="space-y-5"><Toast message={toast} error={error} /><PageHeader title="Lời nhắc" subtitle="Tạo thêm những lời nhắc nhỏ theo cách của mình." />
    {items.length > 0 && <section className="space-y-2">{items.map(item => <article key={item.id} className="card flex items-center gap-3 p-4"><div className="grid h-11 w-11 place-items-center rounded-xl bg-rose-50 text-xl">⏰</div><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><h2 className="truncate text-sm font-extrabold">{item.name}</h2><span className={`h-2 w-2 rounded-full ${item.active ? "bg-emerald-500" : "bg-stone-300"}`} /></div><p className="mt-1 truncate text-xs text-stone-500">{item.time} · {item.weather}</p></div><button onClick={() => remove(item.id)} className="p-2 text-stone-400" aria-label={`Xóa ${item.name}`}><Trash2 size={17} /></button></article>)}</section>}
    <section className="card p-5"><div className="flex items-center gap-2"><Plus size={17} className="text-rose-600" /><h2 className="section-title">Tạo lời nhắc riêng</h2></div><div className="mt-4 space-y-3"><label className="block text-xs font-bold text-stone-500">Tên<input className="field mt-1.5" placeholder="Nhắc uống nước" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></label><label className="block text-xs font-bold text-stone-500">Giờ<input type="time" className="field mt-1.5" value={form.time} onChange={e => setForm(p => ({ ...p, time: e.target.value }))} /></label><label className="block text-xs font-bold text-stone-500">Nội dung<textarea className="field mt-1.5 h-24 resize-none" placeholder="Nhớ uống nước nha mình 💧" value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} /></label><label className="block text-xs font-bold text-stone-500">Điều kiện thời tiết<select className="field mt-1.5" value={form.weather} onChange={e => setForm(p => ({ ...p, weather: e.target.value as CustomReminder["weather"] }))}><option value="None">Không áp dụng</option><option value="Rain">Có mưa</option><option value="Hot">Trời nóng</option><option value="Cold">Trời lạnh</option></select></label><button onClick={() => setForm(p => ({ ...p, active: !p.active }))} className={`btn w-full ${form.active ? "btn-primary" : "btn-secondary"}`}>Trạng thái: {form.active ? "ĐANG BẬT" : "ĐANG TẮT"}</button><button onClick={save} className="btn btn-primary w-full">Lưu lời nhắc</button></div></section>
    <p className="px-2 text-center text-xs leading-5 text-stone-400">Lời nhắc được tự động đồng bộ và sẽ chạy khi ứng dụng đóng.</p>
  </main>;
}
