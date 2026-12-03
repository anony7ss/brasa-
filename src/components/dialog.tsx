"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { CloseIcon } from "./icons";
export function Dialog({ open, onClose, title, children, className = "" }: { open: boolean; onClose: () => void; title: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const callback = useRef(onClose);
  useEffect(() => { callback.current = onClose; }, [onClose]);
  useEffect(() => {
    const el = ref.current;
    if (!el || !open) return;
    const previous = document.activeElement as HTMLElement | null;
    el.showModal();
    document.documentElement.classList.add("modal-open");
    window.dispatchEvent(new CustomEvent("brasa:scroll-lock", { detail: true }));
    return () => {
      el.close();
      document.documentElement.classList.remove("modal-open");
      window.dispatchEvent(new CustomEvent("brasa:scroll-lock", { detail: false }));
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open]);
  return <dialog ref={ref} aria-label={title} className={`dialog ${className}`} data-lenis-prevent onCancel={(e) => { e.preventDefault(); callback.current(); }} onClick={(e) => { if (e.target === e.currentTarget) callback.current(); }}>
    {open && <div className="dialog-body"><button className="icon-button dialog-close" aria-label={`Fechar ${title.toLowerCase()}`} onClick={onClose} autoFocus><CloseIcon /></button>{children}</div>}
  </dialog>;
}
