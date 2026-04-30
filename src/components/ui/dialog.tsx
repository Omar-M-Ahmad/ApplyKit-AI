"use client";

import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface DialogProps {
  open: boolean;
  title: string;
  description?: string;
  closeLabel: string;
  children: ReactNode;
  footer?: ReactNode;
  onOpenChange: (open: boolean) => void;
  className?: string;
}

export function Dialog({ open, title, description, closeLabel, children, footer, onOpenChange, className }: DialogProps) {
  useEffect(() => {
    if (!open) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onOpenChange(false);
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
      <button type="button" className="absolute inset-0 cursor-default bg-background/70 backdrop-blur-md" aria-label={closeLabel} onClick={() => onOpenChange(false)} />
      <div className={cn("relative z-10 flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl", className)}>
        <div className="flex items-start justify-between gap-4 border-b border-border bg-secondary/40 p-4 sm:p-5">
          <div className="min-w-0">
            <h2 id="dialog-title" className="text-base font-bold tracking-tight sm:text-lg">{title}</h2>
            {description && <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm">{description}</p>}
          </div>
          <button type="button" className="focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-background transition hover:bg-secondary" aria-label={closeLabel} onClick={() => onOpenChange(false)}>
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</div>
        {footer && <div className="border-t border-border bg-secondary/30 p-4 sm:p-5">{footer}</div>}
      </div>
    </div>
  );
}
