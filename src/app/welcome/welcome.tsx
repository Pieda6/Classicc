"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { login, register } from "@/app/(store)/account/actions";
import { Field, FormMessage, SubmitButton } from "@/components/store/form-bits";
import { cn } from "@/lib/utils";

const INTRO_KEY = "classiccc-intro-seen";

export function Welcome({ next, initialMode }: { next: string; initialMode: "signup" | "login" }) {
  const [mode, setMode] = useState(initialMode);
  const [intro, setIntro] = useState<"play" | "lift" | "done">("done");

  // The wordmark entrance plays once per visit.
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(INTRO_KEY) === "1";
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {}
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setIntro("play");
    const a = setTimeout(() => setIntro("lift"), 2300);
    const b = setTimeout(() => setIntro("done"), 3300);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, []);

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[1.1fr_1fr] bg-bg">
      {/* ---------- Left: the house ---------- */}
      <section className="relative overflow-hidden bg-ink text-paper min-h-[46svh] lg:min-h-svh">
        <div className="absolute inset-x-0 top-0 p-6 md:p-10 flex justify-between eyebrow text-paper/60">
          <span>CLASSICCC</span>
          <span>Members&apos; entrance</span>
        </div>
        <p
          aria-hidden
          className="absolute inset-x-0 top-[16%] text-center font-display font-semibold leading-[0.8] text-[22vw] lg:text-[12.5vw] text-outline text-paper/25 select-none"
        >
          CLASSICCC
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/hero-model.webp"
          alt="Model wearing the CLASSICCC Timeless Elegance shirt"
          className="absolute left-1/2 -translate-x-1/2 bottom-0 h-[76%] w-auto max-w-none object-contain grayscale contrast-[1.1] animate-fade-up [animation-duration:1.4s]"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink via-ink/80 to-transparent" />
        <div className="absolute left-6 md:left-10 bottom-6 md:bottom-10 max-w-sm">
          <p className="font-display text-3xl md:text-4xl font-semibold leading-[0.95]">Move in silence.</p>
          <p className="mt-3 text-[0.85rem] text-paper/70 tracking-[0.1em] leading-relaxed">Timeless elegance — vintage inspiration, modern luxury. Members see every drop first.</p>
        </div>
      </section>

      {/* ---------- Right: join or enter ---------- */}
      <section className="flex flex-col justify-center px-6 py-12 md:px-16 lg:px-20">
        <div className="w-full max-w-md mx-auto">
          <p className="eyebrow text-muted">Welcome to the house</p>
          <h1 className="mt-3 font-display text-5xl md:text-6xl font-semibold leading-[0.9]">
            {mode === "signup" ? <>Join<br />CLASSICCC</> : <>Welcome<br />back</>}
          </h1>

          <div role="tablist" aria-label="Sign up or log in" className="mt-9 grid grid-cols-2 border-b border-ink/20">
            {(["signup", "login"] as const).map((m) => (
              <button
                key={m}
                role="tab"
                type="button"
                aria-selected={mode === m}
                onClick={() => setMode(m)}
                className={cn(
                  "relative pb-3 font-display text-[1.15rem] font-semibold tracking-[0.12em] uppercase transition-colors",
                  mode === m ? "text-ink" : "text-ink/40 hover:text-ink/70",
                )}
              >
                {m === "signup" ? "Create account" : "Log in"}
                <span className={cn("absolute left-0 right-0 -bottom-px h-[4px] bg-ink transition-transform origin-left", mode === m ? "scale-x-100" : "scale-x-0")} />
              </button>
            ))}
          </div>

          <div className="mt-8">{mode === "signup" ? <SignupForm next={next} /> : <LoginForm next={next} />}</div>

          <p className="mt-10 text-[0.72rem] text-muted leading-relaxed tracking-[0.03em]">
            By continuing you agree to our <Link href="/policies/terms" className="underline">Terms</Link> and{" "}
            <Link href="/policies/privacy" className="underline">Privacy policy</Link>. We never sell or share your information.
          </p>
        </div>
      </section>

      {/* ---------- Entrance: the wordmark fills, then the curtain lifts ---------- */}
      {intro !== "done" && (
        <div
          aria-hidden
          className={cn(
            "fixed inset-0 z-[90] bg-ink text-paper grid place-items-center transition-transform duration-[1000ms] ease-[cubic-bezier(.77,0,.18,1)]",
            intro === "lift" && "-translate-y-full",
          )}
        >
          <div className="relative">
            <p className="font-display font-semibold leading-[0.8] text-[17vw] md:text-[12vw] text-outline text-paper/30">CLASSICCC</p>
            <p className="absolute inset-0 font-display font-semibold leading-[0.8] text-[17vw] md:text-[12vw] text-paper [animation:wordfill_1.9s_cubic-bezier(.65,0,.35,1)_both]">CLASSICCC</p>
            <p className="mt-6 text-center text-[0.75rem] tracking-[0.6em] text-paper/60">MOVE IN SILENCE</p>
          </div>
        </div>
      )}
    </div>
  );
}

function SignupForm({ next }: { next: string }) {
  const [state, action] = useActionState(register, undefined);
  const fe = state?.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <FormMessage state={state} />
      <Field name="name" label="Full name" autoComplete="name" required error={fe.name} />
      <Field name="email" label="Email" type="email" autoComplete="email" required error={fe.email} />
      <Field name="phone" label="Phone (optional)" type="tel" autoComplete="tel" placeholder="+234" error={fe.phone} />
      <Field name="password" label="Password" type="password" autoComplete="new-password" required minLength={8} error={fe.password} />
      <p className="text-xs text-muted -mt-2">At least 8 characters, with a letter and a number.</p>
      <label className="flex items-start gap-3 text-[0.82rem] cursor-pointer">
        <input type="checkbox" name="newsletter" defaultChecked className="mt-0.5 accent-ink size-4" />
        <span>Send me first looks at new drops and private sales.</span>
      </label>
      <SubmitButton className="w-full !py-4" pendingText="Creating your account…">Enter the house</SubmitButton>
    </form>
  );
}

function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <FormMessage state={state} />
      <Field name="email" label="Email" type="email" autoComplete="email" required />
      <Field name="password" label="Password" type="password" autoComplete="current-password" required />
      <div className="text-right">
        <Link href="/account/forgot-password" className="text-[0.8rem] underline text-muted hover:text-ink">Forgot password?</Link>
      </div>
      <SubmitButton className="w-full !py-4" pendingText="Logging in…">Log in</SubmitButton>
    </form>
  );
}
