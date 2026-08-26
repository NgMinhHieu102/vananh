export function Toast({ message, error = false }: { message: string; error?: boolean }) {
  if (!message) return null;
  return <div role="status" className={`fixed left-1/2 top-[max(16px,env(safe-area-inset-top))] z-[70] w-[calc(100%-32px)] max-w-md -translate-x-1/2 rounded-2xl px-4 py-3 text-sm font-semibold shadow-xl ${error ? "bg-stone-800 text-white" : "bg-emerald-700 text-white"}`}>{message}</div>;
}
