// src/components/ui/Modal.tsx
import React, { useEffect } from "react";

type Size = "md" | "lg" | "xl";

export default function Modal({
  open,
  title,
  onClose,
  children,
  size = "xl",
}: {
  open: boolean;
  title?: string;
  onClose: () => void;
  children: React.ReactNode;
  size?: Size;
}) {
  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [open, onClose]);

  if (!open) return null;

  const sizeClass =
    size === "md" ? "max-w-2xl" : size === "lg" ? "max-w-3xl" : "max-w-5xl";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30" aria-hidden="true" onClick={onClose} />

      {/* Dialog */}
      <div className={`relative w-full ${sizeClass} mx-4 rounded-2xl bg-white shadow-xl border border-slate-200`}>
        {/* Header (sticky) */}
        <div className="sticky top-0 z-10 px-4 py-3 border-b bg-white rounded-t-2xl flex items-center justify-between">
          <div className="text-sm font-semibold">{title || "Modal"}</div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-700 text-sm" aria-label="Close">
            ✕
          </button>
        </div>

        {/* Content (scrollable) */}
        <div className="px-4 py-4 max-h-[75vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
