"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthState } from "./actions";

export function AuthForm({
  mode,
  action,
  next,
  demo,
}: {
  mode: "login" | "signup";
  action: (s: AuthState, f: FormData) => Promise<AuthState>;
  next?: string;
  demo?: { email: string; password: string };
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-20">
      <div className="card p-6 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight">
          {mode === "login" ? "Welcome back" : "Create your student profile"}
        </h1>
        <p className="mt-1 text-sm text-ink/60">
          {mode === "login"
            ? "Log in to edit your profile and directory settings."
            : "Nothing is public until you switch on directory consent."}
        </p>
        <form action={formAction} className="mt-6 space-y-4">
          {next && <input type="hidden" name="next" value={next} />}
          {mode === "signup" && (
            <div>
              <label className="label" htmlFor="name">Full name</label>
              <input className="input" id="name" name="name" autoComplete="name" placeholder="Aanya Sharma" />
            </div>
          )}
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input className="input" id="email" name="email" type="email" required autoComplete="email"
              defaultValue={demo?.email} />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input className="input" id="password" name="password" type="password" required minLength={8}
              autoComplete={mode === "login" ? "current-password" : "new-password"} defaultValue={demo?.password} />
          </div>
          {state?.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{state.error}</p>}
          <button className="btn-primary w-full" disabled={pending}>
            {pending ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-ink/60">
          {mode === "login" ? (
            <>New here? <Link className="font-semibold text-spark" href="/signup">Create a profile</Link></>
          ) : (
            <>Already have an account? <Link className="font-semibold text-spark" href="/login">Log in</Link></>
          )}
        </p>
      </div>
      {mode === "login" && (
        <p className="mt-4 rounded-xl bg-lavender px-4 py-3 text-center text-xs text-deep">
          Reviewer test login: <b>demo@buildemics.test</b> / <b>demo1234</b>
        </p>
      )}
    </div>
  );
}
