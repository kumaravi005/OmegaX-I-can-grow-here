"use client";

import { CheckCircle2, X } from "lucide-react";

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export function Toast({ message, onDismiss }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 md:bottom-6 left-4 right-4 md:left-auto md:right-6 z-50 md:max-w-sm rounded-xl border border-slate-200 bg-slate-900 px-4 py-3 text-sm text-white shadow-lg flex items-center justify-between gap-3"
    >
      <span className="flex items-center gap-2.5">
        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
        <span>{message}</span>
      </span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-slate-400 hover:text-white cursor-pointer shrink-0"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
