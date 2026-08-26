"use client";
import { useEffect, useState } from "react";
import { Bell, Copy } from "lucide-react";
import { Toast } from "./Toast";
import { getSyncSecret } from "@/lib/storage";

function decodeKey(value: string) {
  const padding = "=".repeat((4 - value.length % 4) % 4);
  const raw = atob((value + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
}

export function PushControls() {
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");
  const [subscription, setSubscription] = useState(""); const [toast, setToast] = useState(""); const [bad, setBad] = useState(false);
  useEffect(() => { setPermission("Notification" in window ? Notification.permission : "unsupported"); }, []);
  const enable = async () => {
    try {
      if (!("serviceWorker" in navigator) || (!("PushManager" in window))) throw new Error("Thiết bị hoặc trình duyệt chưa hỗ trợ thông báo đẩy");
      if (!window.matchMedia("(display-mode: standalone)").matches && /iPhone|iPad/.test(navigator.userAgent)) throw new Error("Trên iPhone, hãy chọn Thêm vào Màn hình chính rồi mở ứng dụng để bật thông báo");
      const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY; if (!key) throw new Error("Thiếu NEXT_PUBLIC_VAPID_PUBLIC_KEY");
      const result = await Notification.requestPermission(); setPermission(result); if (result !== "granted") throw new Error("Bạn chưa cho phép thông báo");
      const registration = await navigator.serviceWorker.register("/sw.js"); await navigator.serviceWorker.ready;
      const current = await registration.pushManager.getSubscription();
      const sub = current || await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: decodeKey(key) });
      const secret = getSyncSecret();
      if (secret) {
        const response = await fetch("/api/reminders/subscribe", { method: "POST", headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" }, body: JSON.stringify(sub.toJSON()) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Không thể đăng ký điện thoại");
      }
      setSubscription(JSON.stringify(sub.toJSON())); setBad(false); setToast(secret ? "Đã bật và đăng ký điện thoại tự động ❤️" : "Đã bật thông báo. Hãy nhập Mã kết nối, lưu cài đặt rồi bấm lại nút này.");
    } catch (e) { setBad(true); setToast(e instanceof Error ? e.message : "Không thể bật thông báo"); }
    setTimeout(() => setToast(""), 5000);
  };
  const test = async () => {
    try { const r = await fetch("/api/notifications/test", { method: "POST" }); const d = await r.json(); if (!r.ok) throw new Error(d.error); setBad(false); setToast("Đã gửi thông báo thử ❤️"); }
    catch (e) { setBad(true); setToast(e instanceof Error ? e.message : "Không thể gửi thử"); } setTimeout(() => setToast(""), 4000);
  };
  return <section className="card p-5"><Toast message={toast} error={bad} />
    <div className="flex items-center justify-between"><div><p className="eyebrow">Thông báo</p><h2 className="section-title mt-1">Trạng thái thông báo</h2></div><span className={`rounded-full px-3 py-1 text-xs font-extrabold ${permission === "granted" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{permission === "granted" ? "● Đã bật" : "● Chưa bật"}</span></div>
    <div className="mt-4 grid gap-2 sm:grid-cols-2"><button onClick={enable} className="btn btn-primary flex items-center justify-center gap-2"><Bell size={17} /> Bật thông báo</button><button onClick={test} className="btn btn-secondary">Gửi thông báo thử</button></div>
    {subscription && <div className="mt-4 rounded-2xl bg-stone-50 p-3"><p className="text-xs leading-5 text-stone-500">Chỉ cần làm một lần: sao chép mã JSON này vào biến <b>PUSH_SUBSCRIPTION_JSON</b> trên Vercel, rồi triển khai lại.</p><textarea readOnly value={subscription} className="field mt-2 h-24 resize-none text-[10px]" aria-label="Mã đăng ký thông báo đẩy" /><button onClick={() => navigator.clipboard.writeText(subscription)} className="mt-2 flex items-center gap-1 text-xs font-bold text-rose-700"><Copy size={13} /> Sao chép</button></div>}
  </section>;
}
