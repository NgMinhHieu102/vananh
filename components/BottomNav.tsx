"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock3, Home, MessageCircle, Settings } from "lucide-react";

const items = [
  { href: "/", label: "Trang chủ", icon: Home },
  { href: "/reminders", label: "Lời nhắc", icon: Clock3 },
  { href: "/chat", label: "Trò chuyện", icon: MessageCircle },
  { href: "/settings", label: "Cài đặt", icon: Settings }
];

export function BottomNav() {
  const path = usePathname();
  return <nav aria-label="Điều hướng chính" className="fixed bottom-0 left-1/2 z-50 flex w-full max-w-[480px] -translate-x-1/2 justify-around border-t border-rose-100 bg-white/95 px-2 pt-2 backdrop-blur-xl" style={{ paddingBottom: "max(10px, env(safe-area-inset-bottom))" }}>
    {items.map(({ href, label, icon: Icon }) => {
      const active = href === "/" ? path === "/" : path.startsWith(href);
      return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`flex min-w-16 flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-bold transition ${active ? "text-rose-700" : "text-stone-500"}`}>
        <Icon size={20} strokeWidth={active ? 2.6 : 2} /><span>{label}</span>
      </Link>;
    })}
  </nav>;
}
