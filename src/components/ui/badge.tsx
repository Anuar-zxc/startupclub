import { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[7px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono-label text-[11px] uppercase tracking-[0.12em] text-[var(--text2)]",
        className,
      )}
      {...props}
    />
  );
}
