"use client";

import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";

type DialogSize = "sm" | "md" | "lg" | "4xl";

interface ClinicalDialogProps {
  isOpen: boolean;
  onClose: () => void;
  ariaLabelledBy?: string;
  ariaLabel?: string;
  size?: DialogSize;
  closeOnBackdrop?: boolean;
  backdropClassName?: string;
  panelClassName?: string;
  barePanel?: boolean;
  children: React.ReactNode;
}

const SIZE_CLASSES: Record<DialogSize, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  "4xl": "max-w-4xl",
};

/**
 * Accessible Clinical Editorial modal dialog shell with focus trapping,
 * Escape dismissal, scroll lock, and opener focus restoration.
 */
export function ClinicalDialog({
  isOpen,
  onClose,
  ariaLabelledBy,
  ariaLabel,
  size = "lg",
  closeOnBackdrop = true,
  backdropClassName = "",
  panelClassName = "",
  barePanel = false,
  children,
}: ClinicalDialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    openerRef.current = document.activeElement as HTMLElement | null;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = panel.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length > 0) {
        focusable[0].focus({ preventScroll: true });
      } else {
        panel.focus({ preventScroll: true });
      }
    }, 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }

      if (e.key === "Tab" && panelRef.current) {
        const focusable = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      openerRef.current?.focus?.({ preventScroll: true });
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={ariaLabelledBy}
      aria-label={ariaLabel}
      onClick={(e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) {
          onCloseRef.current();
        }
      }}
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 overflow-hidden overscroll-none ${backdropClassName}`}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={
          barePanel
            ? `relative w-full ${SIZE_CLASSES[size]} max-h-[90dvh] overflow-y-auto overscroll-contain outline-none transform-gpu will-change-scroll ${panelClassName}`
            : `relative w-full ${SIZE_CLASSES[size]} max-h-[90dvh] overflow-y-auto overflow-x-hidden overscroll-contain bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-xl shadow-lg text-[var(--text-primary)] outline-none transform-gpu will-change-scroll ${panelClassName}`
        }
      >
        {children}
      </div>
    </div>
  );
}

interface ClinicalDialogCloseProps {
  onClick: () => void;
  ariaLabel?: string;
  className?: string;
}

/** Standard 44x44 accessible modal close icon button. */
export function ClinicalDialogClose({
  onClick,
  ariaLabel = "Close dialog",
  className = "",
}: ClinicalDialogCloseProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`min-w-[44px] min-h-[44px] -mr-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-main)] inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] shrink-0 ${className}`}
    >
      <X size={18} />
    </button>
  );
}
