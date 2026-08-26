"use client";
import { useEffect, useState } from "react";
import type { WeatherData } from "@/lib/types";
import { getSettings } from "@/lib/storage";

export function WeatherCard() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/weather?city=${encodeURIComponent(getSettings().location)}`, { signal: controller.signal })
      .then(async r => { const d = await r.json(); if (!r.ok) throw new Error(d.error); return d; })
      .then(setWeather).catch(e => { if (e.name !== "AbortError") setError(e.message || "Không thể tải thời tiết"); });
    return () => controller.abort();
  }, []);
  const conditionVi: Record<string, string> = { Rain: "Có mưa", Sunny: "Trời nắng", Clear: "Trời quang", Cloudy: "Nhiều mây", Overcast: "U ám" };
  if (error) return <section className="card p-5"><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-red-500" /><span className="text-sm font-bold">Lỗi thời tiết</span></div><p className="mt-2 text-sm text-stone-500">{error}. Kiểm tra khóa API thời tiết trong cài đặt máy chủ.</p></section>;
  if (!weather) return <section className="card h-44 animate-pulse bg-white/60 p-5" aria-label="Đang tải thời tiết" />;
  return <section className="card overflow-hidden p-5 fade-in">
    <div className="flex items-start justify-between"><div><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /><p className="eyebrow !text-emerald-700">Đã kết nối thời tiết</p></div><h2 className="mt-2 text-lg font-extrabold">{weather.city}</h2><p className="mt-1 text-sm text-stone-500">{conditionVi[weather.condition] || weather.condition}</p></div><span className="text-5xl" aria-label={weather.condition}>{weather.icon}</span></div>
    <div className="mt-5 flex items-end justify-between"><strong className="text-4xl tracking-tight">{weather.temperature}°C</strong><span className="rounded-full bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-700">Mưa {weather.rainProbability}%</span></div>
    {(weather.rainProbability >= 50 || weather.temperature >= 33) && <div className="mt-4 border-t border-stone-100 pt-3 text-sm font-semibold text-rose-800">{weather.rainProbability >= 50 ? "Nhớ mang áo mưa nha ☔" : "Nhớ uống đủ nước nhé 💧"}</div>}
  </section>;
}
