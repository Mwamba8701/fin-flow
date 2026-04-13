import { useEffect, useState } from "react";
import { onToast, type ToastTone } from "../utils/appEvents";

interface ToastItem {
  id: number;
  tone: ToastTone;
  message: string;
}

const toneClasses: Record<ToastTone, string> = {
  success: "border-emerald-500/30 bg-emerald-500/15 text-emerald-200",
  error: "border-rose-500/30 bg-rose-500/15 text-rose-200",
};

export function ToastViewport() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    return onToast(({ tone, message }) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((current) => [...current, { id, tone, message }]);
      window.setTimeout(() => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
      }, 3200);
    });
  }, []);

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-3 px-4">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto rounded-2xl border px-4 py-3 text-sm shadow-glow backdrop-blur ${toneClasses[toast.tone]}`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
