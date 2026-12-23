"use client";

import { useActionState } from "react";
import { resendCode, startOver, verifyEmail } from "./actions";
import { FormMessage, SubmitButton } from "@/components/store/form-bits";

export function VerifyForm({ next }: { next: string }) {
  const [state, action] = useActionState(verifyEmail, undefined);
  const [resent, resend] = useActionState(resendCode, undefined);
  return (
    <>
      <form action={action} className="mt-7 space-y-4">
        <input type="hidden" name="next" value={next} />
        <FormMessage state={state} />
        <label htmlFor="code" className="label">Code</label>
        <input
          id="code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9 ]{6,7}"
          maxLength={7}
          required
          autoFocus
          placeholder="••••••"
          className="field text-center text-2xl tracking-[0.5em] font-semibold"
        />
        <SubmitButton className="w-full !py-4" pendingText="Checking…">Confirm and enter</SubmitButton>
      </form>
      <div className="mt-6 pt-6 border-t border-line space-y-3 text-[0.85rem]">
        <FormMessage state={resent} />
        <form action={resend}>
          <button className="underline text-muted hover:text-ink">Didn&apos;t get it? Send a new code</button>
        </form>
        <form action={startOver}>
          <button className="underline text-muted hover:text-ink">Wrong email? Start again</button>
        </form>
      </div>
    </>
  );
}
