"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/actions/admin";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="password" className="label">الباسورد</label>
        <input id="password" name="password" type="password" required autoFocus autoComplete="current-password" className="input" dir="ltr" />
      </div>
      {state.error && <p role="alert" className="rounded-2xl bg-coral-100 text-coral-700 px-4 py-3">{state.error}</p>}
      <button className="btn-primary" disabled={pending}>{pending ? "لحظة…" : "دخول"}</button>
    </form>
  );
}
