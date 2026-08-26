"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Send } from "lucide-react";
import { PushControls } from "@/components/PushControls";
import { Toast } from "@/components/Toast";
import { defaultSettings } from "@/lib/defaults";
import { getCustomReminders, getSettings, getSyncSecret, saveCustomReminders, saveSettings, saveSyncSecret } from "@/lib/storage";
import type { CustomReminder, ReminderType, Settings } from "@/lib/types";

const labels: Record<ReminderType, string> = { morning: "Nhắc trước khi đi làm", rain: "Nhắc mang áo mưa", work: "Đi làm", home: "Về nhà", bedtime: "Đi ngủ" };
export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>(defaultSettings); const [customReminders, setCustomReminders] = useState<CustomReminder[]>([]); const [syncSecret, setSyncSecret] = useState(""); const [toast, setToast] = useState("");
  useEffect(() => { setSettings(getSettings()); setCustomReminders(getCustomReminders()); setSyncSecret(getSyncSecret()); }, []);
  const updateReminder = (key: ReminderType, field: "enabled" | "time", value: boolean | string) => setSettings(p => ({ ...p, [key]: { ...p[key], [field]: value } }));
  const updateCustom = (id: string, changes: Partial<Pick<CustomReminder, "time" | "active">>) => setCustomReminders(items => items.map(item => item.id === id ? { ...item, ...changes } : item));
  const save = async () => {
    saveSettings(settings); saveCustomReminders(customReminders); saveSyncSecret(syncSecret.trim());
    if (!syncSecret.trim()) { setToast("Hãy nhập mã kết nối để bật lịch tự động"); setTimeout(() => setToast(""), 4000); return; }
    try {
      const response = await fetch("/api/reminders/sync", { method: "POST", headers: { Authorization: `Bearer ${syncSecret.trim()}`, "Content-Type": "application/json" }, body: JSON.stringify({ settings, customReminders }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error);
      setToast("Đã lưu và đồng bộ lịch tự động ❤️");
    } catch (error) { setToast(error instanceof Error ? error.message : "Không thể đồng bộ lịch"); }
    setTimeout(() => setToast(""), 4000);
  };
  return <main className="space-y-5"><Toast message={toast} /><PageHeader title="Cài đặt" subtitle="Thiết lập những lời nhắc dành riêng cho mình." /><PushControls />
    <section className="card p-5">
      <p className="eyebrow">Lời nhắc</p><h2 className="section-title mt-1">Lịch hằng ngày</h2>
      <div className="mt-4 divide-y divide-stone-100">{(Object.keys(labels) as ReminderType[]).map(key => <div key={key} className="grid grid-cols-[64px_minmax(0,1fr)_48px] items-center gap-3 py-3"><label className="text-sm font-bold" htmlFor={`${key}-time`}>{labels[key]}</label><input id={`${key}-time`} type="time" className="field" value={settings[key].time} onChange={e => updateReminder(key, "time", e.target.value)} /><button role="switch" aria-label={`Bật hoặc tắt ${labels[key]}`} aria-checked={settings[key].enabled} onClick={() => updateReminder(key, "enabled", !settings[key].enabled)} className={`relative h-7 w-12 rounded-full transition ${settings[key].enabled ? "bg-rose-600" : "bg-stone-300"}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${settings[key].enabled ? "left-6" : "left-1"}`} /></button></div>)}</div>
      {customReminders.length > 0 && <div className="mt-5 border-t border-stone-100 pt-5"><p className="text-xs font-extrabold uppercase tracking-wider text-stone-400">Lời nhắc riêng</p><div className="mt-2 divide-y divide-stone-100">{customReminders.map(item => <div key={item.id} className="grid grid-cols-[64px_minmax(0,1fr)_48px] items-center gap-3 py-3"><label className="truncate text-sm font-bold" htmlFor={`custom-${item.id}`}>{item.name}</label><input id={`custom-${item.id}`} type="time" className="field" value={item.time} onChange={event => updateCustom(item.id, { time: event.target.value })} /><button role="switch" aria-label={`Bật hoặc tắt ${item.name}`} aria-checked={item.active} onClick={() => updateCustom(item.id, { active: !item.active })} className={`relative h-7 w-12 rounded-full transition ${item.active ? "bg-rose-600" : "bg-stone-300"}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${item.active ? "left-6" : "left-1"}`} /></button></div>)}</div><p className="mt-3 text-xs leading-5 text-stone-400">Các lời nhắc này lưu trên thiết bị và chưa tự đồng bộ sang n8n.</p></div>}
    </section>
    <section className="card p-5"><p className="eyebrow">Đồng bộ tự động</p><h2 className="section-title mt-1">Mã kết nối</h2><p className="mt-2 text-xs leading-5 text-stone-500">Nhập cùng giá trị REMINDER_SYNC_SECRET đã đặt trên Vercel. Mã chỉ lưu trên thiết bị này.</p><input type="password" className="field mt-3" value={syncSecret} onChange={event => setSyncSecret(event.target.value)} placeholder="Nhập mã kết nối" autoComplete="off" /></section>
    <section className="card p-5"><p className="eyebrow">Thời tiết</p><h2 className="section-title mt-1">Dự báo thời tiết</h2><label className="mt-4 block text-xs font-bold text-stone-500">Địa điểm<input className="field mt-1.5" value={settings.location} onChange={e => setSettings(p => ({ ...p, location: e.target.value }))} /></label><label className="mt-4 block text-xs font-bold text-stone-500">Ngưỡng khả năng mưa: {settings.rain.threshold}%<input type="range" min="10" max="100" step="5" className="mt-2 w-full accent-rose-600" value={settings.rain.threshold} onChange={e => setSettings(p => ({ ...p, rain: { ...p.rain, threshold: Number(e.target.value) } }))} /></label></section>
    <button onClick={save} className="btn btn-primary w-full">Lưu cài đặt</button>
    <Link href="/sender" className="btn btn-secondary flex w-full items-center justify-center gap-2"><Send size={17} /> Mở trang gửi lời nhắc</Link>
    <Link href="/install" className="btn btn-secondary flex w-full items-center justify-center">Hướng dẫn cài trên iPhone</Link>
  </main>;
}
