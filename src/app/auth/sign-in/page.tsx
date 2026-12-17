"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-5 py-16">
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 space-y-6">
        <header className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)]">
            Welcome Back
          </p>
          <h1 id="signin-heading" className="font-serif text-3xl font-semibold">
            Sign in to ORGX
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            Access your organization diagnostics, saved drafts, and reports.
          </p>
        </header>

        <div aria-live="polite">
          {error && (
            <p
              role="alert"
              className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-md px-3.5 py-2.5"
            >
              {error}
            </p>
          )}
        </div>

        <form
          method="POST"
          action="/api/auth/login"
          aria-labelledby="signin-heading"
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div className="flex flex-col gap-1.5">
            <label htmlFor="signin-email" className="text-sm font-semibold">
              Email <span aria-hidden="true">*</span>
            </label>
            <input
              id="signin-email"
              name="email"
              type="email"
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="signin-password" className="text-sm font-semibold">
                Password <span aria-hidden="true">*</span>
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{showPassword ? "Hide" : "Show"}</span>
              </button>
            </div>
            <input
              id="signin-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] px-4 py-3 text-sm font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-md cursor-pointer disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="text-sm text-center text-[var(--ink-secondary)]">
          New to ORGX?{" "}
          <Link
            href="/auth/sign-up"
            className="font-semibold text-[var(--accent-primary)] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
