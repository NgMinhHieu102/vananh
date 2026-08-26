"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Send } from "lucide-react";
import { PushControls } from "@/components/PushControls";
import { Toast } from "@/components/Toast";
import { defaultSettings } from "@/lib/defaults";
import { getSettings, saveSettings } from "@/lib/storage";
import type { ReminderType, Settings } from "@/lib/types";

const labels: Record<ReminderType, string> = { morning: "Nhắc trước khi đi làm", rain: "Nhắc mang áo mưa", work: "Đi làm", home: "Về nhà", bedtime: "Đi ngủ" };
export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>(defaultSettings); const [toast, setToast] = useState("");
  useEffect(() => setSettings(getSettings()), []);
  const updateReminder = (key: ReminderType, field: "enabled" | "time", value: boolean | string) => setSettings(p => ({ ...p, [key]: { ...p[key], [field]: value } }));
  const save = () => { saveSettings(settings); setToast("Đã lưu cài đặt trên thiết bị này ❤️"); setTimeout(() => setToast(""), 3000); };
  return <main className="space-y-5"><Toast message={toast} /><PageHeader title="Cài đặt" subtitle="Thiết lập những lời nhắc dành riêng cho mình." /><PushControls />
    <section className="card p-5"><p className="eyebrow">Lời nhắc</p><h2 className="section-title mt-1">Lịch hằng ngày</h2><div className="mt-4 divide-y divide-stone-100">{(Object.keys(labels) as ReminderType[]).map(key => <div key={key} className="flex items-center gap-3 py-3"><label className="flex-1 text-sm font-bold" htmlFor={`${key}-time`}>{labels[key]}</label><input id={`${key}-time`} type="time" className="field !w-[112px]" value={settings[key].time} onChange={e => updateReminder(key, "time", e.target.value)} /><button role="switch" aria-label={`Bật hoặc tắt ${labels[key]}`} aria-checked={settings[key].enabled} onClick={() => updateReminder(key, "enabled", !settings[key].enabled)} className={`relative h-7 w-12 shrink-0 rounded-full transition ${settings[key].enabled ? "bg-rose-600" : "bg-stone-300"}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${settings[key].enabled ? "left-6" : "left-1"}`} /></button></div>)}</div></section>
    <section className="card p-5"><p className="eyebrow">Thời tiết</p><h2 className="section-title mt-1">Dự báo thời tiết</h2><label className="mt-4 block text-xs font-bold text-stone-500">Địa điểm<input className="field mt-1.5" value={settings.location} onChange={e => setSettings(p => ({ ...p, location: e.target.value }))} /></label><label className="mt-4 block text-xs font-bold text-stone-500">Ngưỡng khả năng mưa: {settings.rain.threshold}%<input type="range" min="10" max="100" step="5" className="mt-2 w-full accent-rose-600" value={settings.rain.threshold} onChange={e => setSettings(p => ({ ...p, rain: { ...p.rain, threshold: Number(e.target.value) } }))} /></label></section>
    <button onClick={save} className="btn btn-primary w-full">Lưu cài đặt</button>
    <Link href="/sender" className="btn btn-secondary flex w-full items-center justify-center gap-2"><Send size={17} /> Mở trang gửi lời nhắc</Link>
    <Link href="/install" className="btn btn-secondary flex w-full items-center justify-center">Hướng dẫn cài trên iPhone</Link>
  </main>;
}
