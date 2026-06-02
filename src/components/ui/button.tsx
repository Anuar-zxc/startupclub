import { forwardRef, type ButtonHTMLAttributes, type AnchorHTMLAttributes } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "success";
};

const variants = {
  primary: "border border-blue-300/40 bg-[var(--accent)] text-white shadow-[0_16px_0_rgba(25,55,150,0.28),0_26px_46px_rgba(47,92,229,0.28),inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-10px_18px_rgba(0,0,0,0.10)] hover:-translate-y-1 hover:bg-[#234FDB] active:translate-y-1 active:shadow-[0_8px_0_rgba(25,55,150,0.25),0_16px_28px_rgba(47,92,229,0.22),inset_0_1px_0_rgba(255,255,255,0.22)]",
  secondary: "border border-[var(--border2)] bg-[color-mix(in_srgb,var(--surface)_68%,var(--surface2))] text-[var(--text)] shadow-[0_12px_0_rgba(16,24,39,0.08),0_20px_36px_rgba(16,24,39,0.10),inset_0_1px_0_rgba(255,255,255,0.72),inset_0_-8px_14px_rgba(16,24,39,0.04)] hover:-translate-y-1 hover:bg-[var(--surface2)] active:translate-y-1 active:shadow-[0_6px_0_rgba(16,24,39,0.08),0_14px_22px_rgba(16,24,39,0.08)]",
  ghost: "text-[var(--text2)] hover:bg-[var(--surface)] hover:text-[var(--text)]",
  success: "border border-emerald-300/40 bg-[var(--accent2)] text-[#04130E] shadow-[0_16px_0_rgba(6,95,70,0.28),0_26px_46px_rgba(11,159,117,0.25),inset_0_1px_0_rgba(255,255,255,0.26),inset_0_-10px_18px_rgba(0,0,0,0.08)] hover:-translate-y-1 hover:bg-[#078963] active:translate-y-1 active:shadow-[0_8px_0_rgba(6,95,70,0.25),0_16px_28px_rgba(11,159,117,0.20)]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-[8px] px-4 text-sm font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = "Button";

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  variant?: keyof typeof variants;
};

export function ButtonLink({ className, variant = "primary", href, ...props }: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-[8px] px-4 text-sm font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
