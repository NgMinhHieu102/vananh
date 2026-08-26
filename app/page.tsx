import Link from "next/link";
import { Bell, ChevronRight, Heart } from "lucide-react";
import { Checklist } from "@/components/Checklist";
import { WeatherCard } from "@/components/WeatherCard";
import { TimeGreeting } from "@/components/TimeGreeting";

export default function HomePage() {
  return <main className="space-y-5">
    <header className="flex items-start justify-between fade-in"><div><p className="eyebrow">Yêu thương hôm nay</p><h1 className="mt-2 text-[1.75rem] font-extrabold tracking-tight"><TimeGreeting /></h1><p className="mt-1.5 text-sm text-stone-500">Hôm nay mình cũng phải thật cẩn thận nhé.</p></div><div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-rose-100 text-rose-700"><Heart size={21} fill="currentColor" /></div></header>
    <WeatherCard />
    <section className="card bg-gradient-to-br from-[#fff8f7] to-white p-5 fade-in"><div className="flex items-center gap-2"><Bell size={16} className="text-rose-600" /><p className="eyebrow">Lời nhắn hôm nay</p></div><p className="mt-3 text-[15px] font-semibold leading-6">Mình cứ bắt đầu ngày mới thật thong thả nhé. Kiểm tra đủ đồ rồi đi làm an toàn nha ❤️</p><Link href="/sender" className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-rose-700">Gửi một lời nhắc <ChevronRight size={14} /></Link></section>
    <Checklist />
  </main>;
}
