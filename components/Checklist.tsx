"use client";
import { useEffect, useState } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { defaultChecklist } from "@/lib/defaults";

type Item = { id: string; label: string; emoji: string; done?: boolean };
const key = "loveReminderChecklist";

export function Checklist() {
  const [items, setItems] = useState<Item[]>(defaultChecklist);
  const [newItem, setNewItem] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(key) || "null") as { date: string; items: Item[] } | null;
      const today = new Date().toLocaleDateString("en-CA");
      if (stored?.items) setItems(stored.date === today ? stored.items : stored.items.map(i => ({ ...i, done: false })));
    } catch { /* keep defaults */ }
  }, []);
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify({ date: new Date().toLocaleDateString("en-CA"), items }));
  }, [items]);
  const add = () => {
    const label = newItem.trim(); if (!label) return;
    setItems(p => [...p, { id: crypto.randomUUID(), label, emoji: "💝", done: false }]); setNewItem("");
  };
  return <section className="card p-5 fade-in" aria-labelledby="checklist-title">
    <div className="mb-4 flex items-center justify-between"><div><p className="eyebrow">Checklist</p><h2 id="checklist-title" className="section-title mt-1">Trước khi đi làm nhớ kiểm tra ❤️</h2></div><span className="text-xs font-bold text-stone-400">{items.filter(i => i.done).length}/{items.length}</span></div>
    <div className="space-y-2">
      {items.map(item => <div key={item.id} className="group flex min-h-12 items-center gap-3 rounded-2xl bg-stone-50 px-3">
        <button aria-label={`${item.done ? "Bỏ chọn" : "Đánh dấu"} ${item.label}`} onClick={() => setItems(p => p.map(i => i.id === item.id ? { ...i, done: !i.done } : i))} className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border ${item.done ? "border-rose-600 bg-rose-600 text-white" : "border-stone-300 bg-white"}`}>{item.done && <Check size={15} />}</button>
        <span aria-hidden className="text-lg">{item.emoji}</span>
        {editing === item.id ? <input autoFocus className="field !min-h-9 flex-1 py-1" value={item.label} onChange={e => setItems(p => p.map(i => i.id === item.id ? { ...i, label: e.target.value } : i))} onKeyDown={e => e.key === "Enter" && setEditing(null)} /> : <span className={`flex-1 text-sm font-semibold ${item.done ? "text-stone-400 line-through" : ""}`}>{item.label}</span>}
        <button onClick={() => setEditing(editing === item.id ? null : item.id)} aria-label={`Sửa ${item.label}`} className="p-2 text-stone-400">{editing === item.id ? <X size={16} /> : <Pencil size={15} />}</button>
        <button onClick={() => setItems(p => p.filter(i => i.id !== item.id))} aria-label={`Xóa ${item.label}`} className="p-2 text-stone-400"><Trash2 size={15} /></button>
      </div>)}
    </div>
    <div className="mt-3 flex gap-2"><input value={newItem} onChange={e => setNewItem(e.target.value)} onKeyDown={e => e.key === "Enter" && add()} className="field flex-1" placeholder="Thêm đồ cần nhớ…" aria-label="Tên món đồ mới" /><button onClick={add} className="btn btn-secondary grid w-12 place-items-center" aria-label="Thêm món đồ"><Plus size={18} /></button></div>
  </section>;
}
