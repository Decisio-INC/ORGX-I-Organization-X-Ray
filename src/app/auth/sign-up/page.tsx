"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function SignUpPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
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
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, roleTitle, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create account.");
        return;
      }
      router.push("/onboarding");
      router.refresh();
    } catch {
      setError("Network error while creating your account.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-5 py-16">
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 space-y-6">
        <header className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)]">
            Create Workspace
          </p>
          <h1 id="signup-heading" className="font-serif text-3xl font-semibold">
            Run Your Organization X-Ray
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            Create your founder or executive account to set up your
            organization profile.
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
          action="/api/auth/register"
          aria-labelledby="signup-heading"
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div className="flex flex-col gap-1.5">
            <label htmlFor="full-name" className="text-sm font-semibold">
              Full name <span aria-hidden="true">*</span>
            </label>
            <input
              id="full-name"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (error) setError(null);
              }}
              className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="role-title" className="text-sm font-semibold">
              Role / Title
            </label>
            <input
              id="role-title"
              name="roleTitle"
              type="text"
              autoComplete="organization-title"
              placeholder="e.g., Founder & CEO, COO"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="signup-email" className="text-sm font-semibold">
              Work email <span aria-hidden="true">*</span>
            </label>
            <input
              id="signup-email"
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
              <label htmlFor="signup-password" className="text-sm font-semibold">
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
            <span id="pwd-hint" className="text-xs text-[var(--ink-muted)]">
              Minimum 8 characters.
            </span>
            <input
              id="signup-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              minLength={8}
              required
              aria-describedby="pwd-hint"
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
            {submitting ? "Creating account..." : "Create Account & Continue"}
          </button>
        </form>

        <p className="text-sm text-center text-[var(--ink-secondary)]">
          Already have an account?{" "}
          <Link
            href="/auth/sign-in"
            className="font-semibold text-[var(--accent-primary)] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
