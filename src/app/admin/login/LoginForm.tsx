"use client";

import { useActionState } from "react";
import { buttonClasses } from "@/components/ui/Button";
import { inputClass } from "@/components/admin/ui";
import { loginAction, type LoginState } from "./actions";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(loginAction, {});

  return (
    <form action={formAction} className="mt-7 space-y-5">
      <div>
        <label htmlFor="username" className="mb-1.5 block text-sm font-semibold">
          Username
        </label>
        <input id="username" name="username" autoComplete="username" required defaultValue="admin" className={inputClass()} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          aria-describedby={state.error ? "login-error" : undefined}
          className={inputClass(Boolean(state.error))}
        />
      </div>
      {state.error ? (
        <p id="login-error" role="alert" className="text-sm font-medium text-plum">
          {state.error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={buttonClasses("dark", "md", "w-full disabled:opacity-70")}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
