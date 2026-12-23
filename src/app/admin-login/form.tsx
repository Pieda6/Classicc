"use client";

import { useActionState } from "react";
import { ownerLogin } from "./actions";
import { FormMessage, SubmitButton } from "@/components/store/form-bits";

export function OwnerLoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(ownerLogin, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <FormMessage state={state} />
      <div>
        <label htmlFor="login" className="label">Login</label>
        <input id="login" name="login" required autoComplete="username" autoCapitalize="none" spellCheck={false} className="field" />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="field" />
      </div>
      <SubmitButton className="w-full !py-4" pendingText="Checking…">Enter admin</SubmitButton>
    </form>
  );
}
