"use client";

import { Check, RotateCcw } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function VerifyPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[var(--bg)]" />}>
      <VerifyForm />
    </Suspense>
  );
}

function VerifyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    const timer = window.setInterval(() => setCountdown((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  async function verify(nextDigits: string[]) {
    const code = nextDigits.join("");
    if (code.length !== 6) return;

    const response = await fetch("/api/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code }),
    });
    const payload = (await response.json()) as { error?: string; next?: string };

    if (!response.ok) {
      setError(payload.error ?? "Неверный код");
      return;
    }

    setSuccess(true);
    window.setTimeout(() => router.push(payload.next ?? "/dashboard"), 500);
  }

  function setDigit(index: number, value: string) {
    const clean = value.replace(/\D/g, "").slice(-1);
    const nextDigits = [...digits];
    nextDigits[index] = clean;
    setDigits(nextDigits);
    setError("");
    if (clean && index < 5) inputs.current[index + 1]?.focus();
    void verify(nextDigits);
  }

  function paste(value: string) {
    const clean = value.replace(/\D/g, "").slice(0, 6).split("");
    if (clean.length !== 6) return;
    setDigits(clean);
    void verify(clean);
  }

  async function resend() {
    const response = await fetch("/api/auth/resend-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const payload = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(payload.error ?? "Не удалось отправить код");
      return;
    }
    setCountdown(60);
  }

  return (
    <main className="paper-grain flex min-h-screen items-center justify-center px-5 py-16">
      <Card className={cn("w-full max-w-lg p-6 transition", error && "animate-[shake_0.28s_ease-in-out]", success && "border-[var(--accent2)]")}>
        <p className="section-label mb-4">Verify</p>
        <h1 className="font-serif-display text-5xl leading-none">Введите 6 цифр</h1>
        <p className="mt-4 text-sm leading-6 text-[var(--text2)]">Мы отправили код на {email}.</p>
        <div className="mt-8 grid grid-cols-6 gap-2">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(node) => {
                inputs.current[index] = node;
              }}
              value={digit}
              onChange={(event) => setDigit(index, event.target.value)}
              onPaste={(event) => {
                event.preventDefault();
                paste(event.clipboardData.getData("text"));
              }}
              inputMode="numeric"
              className={cn(
                "h-14 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-center font-mono-label text-xl outline-none transition focus:border-[var(--accent)]",
                error && "border-red-500 bg-red-500/5",
                success && "border-[var(--accent2)] bg-emerald-500/5",
              )}
            />
          ))}
        </div>
        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
        {success ? <p className="mt-4 flex items-center gap-2 text-sm text-[var(--accent2)]"><Check size={16} /> Успешно, открываем кабинет...</p> : null}
        <Button className="mt-8 w-full" variant="secondary" disabled={countdown > 0} onClick={resend}>
          <RotateCcw size={16} /> {countdown > 0 ? `Отправить снова через ${countdown}` : "Отправить снова"}
        </Button>
      </Card>
    </main>
  );
}
