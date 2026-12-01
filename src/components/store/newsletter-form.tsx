"use client";

import { useActionState } from "react";
import { subscribe } from "@/app/actions/newsletter";
import { cn } from "@/lib/utils";

/** "Join the silence" sign-up. `tone` switches colours for dark sections. */
export function NewsletterForm({ source = "footer", tone = "light", className }: { source?: string; tone?: "light" | "dark"; className?: string }) {
  const [state, action, pending] = useActionState(subscribe, undefined);
  const dark = tone === "dark";
  if (state?.ok)
    return (
      <p role="status" className={cn("font-display text-2xl font-semibold tracking-[0.06em] uppercase", className)}>
        You&apos;re on the list. Welcome to the silence.
      </p>
    );
  return (
    <form action={action} className={cn("w-full", className)}>
      <input type="hidden" name="source" value={source} />
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className={cn("flex items-end border-b-2 pb-2", dark ? "border-paper" : "border-ink")}>
        <label htmlFor={`nl-${source}`} className="sr-only">Email address</label>
        <input
          id={`nl-${source}`}
          name="email"
          type="email"
          required
          placeholder="your@email.com"
          className={cn("flex-1 min-w-0 bg-transparent outline-none text-[0.95rem] py-1", dark ? "placeholder:text-paper/40" : "placeholder:text-ink/40")}
        />
        <button disabled={pending} className="font-display text-[1.05rem] font-semibold tracking-[0.14em] uppercase hover:opacity-60 disabled:opacity-40" data-cursor="JOIN">
          {pending ? "…" : "Subscribe →"}
        </button>
      </div>
      {state?.error && <p className="mt-2 text-xs text-danger" role="alert">{state.error}</p>}
      <p className={cn("mt-3 text-[0.75rem] tracking-[0.04em]", dark ? "text-paper/50" : "text-muted")}>First look at every drop. No noise. Unsubscribe any time.</p>
    </form>
  );
}
