import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return <header className="mb-6 flex items-start gap-3 fade-in">
    <Link href="/" aria-label="Về trang chủ" className="mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-stone-200 bg-white"><ChevronLeft size={20} /></Link>
    <div><p className="eyebrow">Nhắc yêu thương</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight">{title}</h1>{subtitle && <p className="mt-1 text-sm text-stone-500">{subtitle}</p>}</div>
  </header>;
}
