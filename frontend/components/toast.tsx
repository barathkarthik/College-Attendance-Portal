"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, AlertCircle, Info } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue>({
  success: () => {},
  error: () => {},
  info: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

const styles: Record<
  ToastType,
  { icon: typeof CheckCircle2; iconCls: string; border: string; bar: string }
> = {
  success: {
    icon: CheckCircle2,
    iconCls: "text-emerald-500",
    border: "border-emerald-100",
    bar: "bg-emerald-400",
  },
  error: {
    icon: AlertCircle,
    iconCls: "text-red-500",
    border: "border-red-100",
    bar: "bg-red-400",
  },
  info: {
    icon: Info,
    iconCls: "text-[#E50914]",
    border: "border-[#E50914]/20",
    bar: "bg-[#E50914]",
  },
};

function ToastCard({
  t,
  dismiss,
}: {
  t: ToastItem;
  dismiss: () => void;
}) {
  const s = styles[t.type];
  const Icon = s.icon;

  useEffect(() => {
    const timer = setTimeout(dismiss, 4200);
    return () => clearTimeout(timer);
  }, [dismiss]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }}
      className={`relative overflow-hidden flex items-start gap-3 rounded-xl border ${s.border} bg-white px-4 py-3.5 shadow-xl shadow-black/[0.08] w-[320px]`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${s.iconCls}`} />
      <p className="flex-1 text-sm font-medium text-gray-800 leading-snug">
        {t.message}
      </p>
      <button
        onClick={dismiss}
        className="shrink-0 rounded p-0.5 text-gray-400 transition-colors hover:text-gray-600"
        aria-label="Dismiss"
      >
        <X className="h-3.5 w-3.5" />
      </button>
      {/* progress bar */}
      <motion.div
        className={`absolute bottom-0 left-0 h-[2px] ${s.bar}`}
        initial={{ width: "100%" }}
        animate={{ width: "0%" }}
        transition={{ duration: 4.2, ease: "linear" }}
      />
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const remove = useCallback(
    (id: string) => setToasts((p) => p.filter((t) => t.id !== id)),
    []
  );

  const add = useCallback((type: ToastType, message: string) => {
    const id = Math.random().toString(36).slice(2, 9);
    setToasts((p) => [...p.slice(-4), { id, type, message }]);
  }, []);

  const ctx: ToastContextValue = {
    success: (msg) => add("success", msg),
    error: (msg) => add("error", msg),
    info: (msg) => add("info", msg),
  };

  return (
    <ToastContext.Provider value={ctx}>
      {children}
      <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2.5 items-end">
        <AnimatePresence mode="popLayout">
          {toasts.map((t) => (
            <ToastCard key={t.id} t={t} dismiss={() => remove(t.id)} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
