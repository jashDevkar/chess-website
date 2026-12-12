import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  children: ReactNode;
  onClose?: () => void;
}

function Modal({ children, onClose }: ModalProps) {
  useEffect(() => {
    if (!onClose) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-5 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm rounded-2xl bg-surface p-6 text-fg shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] ring-1 ring-fg/10 md:p-8"
      >
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 cursor-pointer rounded-lg p-1 text-fg/50 transition-colors hover:bg-fg/5 hover:text-fg"
          >
            <X className="h-5 w-5" />
          </button>
        )}
        {children}
      </div>
    </div>
  );
}

export const modalTitle = "pr-8 text-2xl leading-tight font-bold font-stretch-condensed tracking-tight md:text-[1.75rem]";
export const modalText = "mt-2 text-[0.95rem] leading-relaxed text-fg/70";
export const primaryButton =
  "w-full cursor-pointer rounded-xl bg-signal py-3 font-semibold text-white shadow-[0_4px_0_var(--color-signal-deep)] transition-[background-color,transform,box-shadow] duration-100 enabled:hover:translate-y-0.5 enabled:hover:bg-signal-bright enabled:hover:shadow-[0_2px_0_var(--color-signal-deep)] enabled:active:translate-y-1 enabled:active:shadow-none disabled:cursor-not-allowed disabled:opacity-40";
export const secondaryButton =
  "w-full cursor-pointer rounded-xl py-3 font-semibold text-fg ring-1 ring-fg/20 transition-colors hover:bg-fg/5";
export const toolbarButton =
  "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-fg/70 transition-colors hover:bg-fg/5 hover:text-fg";
export const linkButton =
  "cursor-pointer self-center rounded-lg px-2 py-1 text-sm text-fg/60 transition-colors hover:text-fg";
export const noteClass = "mt-4 rounded-xl bg-page px-3.5 py-2.5 text-sm text-fg/75";
export const inputClass =
  "w-full rounded-xl bg-page px-4 py-3 text-fg ring-1 ring-fg/15 outline-none placeholder:text-fg/40 focus:ring-2 focus:ring-signal";

export default Modal;
